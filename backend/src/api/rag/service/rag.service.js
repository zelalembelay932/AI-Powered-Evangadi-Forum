import { readFile, stat, unlink } from 'node:fs/promises';
import path from 'node:path';
import { PDFParse } from 'pdf-parse';
import { safeExecute } from '../../../db/config.js';
import {
  BadRequestError,
  NotFoundError,
  ServiceUnavailableError,
} from '../../utils/errors/index.js';
import { calculateCosineSimilarity, generateQuestionEmbedding } from '../question/service/vector.service.js';
import {
  ragStorageDirectory,
  resolveRagStoragePath,
} from './rag.upload.config.js';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_TEXT_MODEL =
  process.env.GEMINI_TEXT_MODEL || 'gemini-2.5-flash-lite';
const readNumberSetting = (name, fallback, min, max) => {
  const rawValue = process.env[name];
  if (rawValue === undefined || rawValue === '') return fallback;
  const value = Number(rawValue);
  return Number.isFinite(value) && value >= min && value <= max
    ? value
    : fallback;
};
const RAG_SIMILARITY_THRESHOLD = readNumberSetting(
  'RAG_SEARCH_THRESHOLD',
  0.45,
  0,
  1,
);
const CHUNK_SIZE = Math.floor(
  readNumberSetting('RAG_CHUNK_CHARS', 1000, 100, 10000),
);
const CHUNK_OVERLAP = Math.floor(
  readNumberSetting(
    'RAG_CHUNK_OVERLAP',
    Math.min(150, Math.floor(CHUNK_SIZE / 2)),
    0,
    Math.floor(CHUNK_SIZE / 2),
  ),
);
const MAX_CHUNKS_PER_DOCUMENT = Math.floor(
  readNumberSetting('RAG_MAX_CHUNKS_PER_DOC', 1000, 1, 10000),
);
const MAX_DOCUMENTS_PER_USER = Math.floor(
  readNumberSetting('RAG_MAX_PDFS_PER_USER', 20, 1, 1000),
);
const MIN_TEXT_CHARACTERS = Math.floor(
  readNumberSetting('RAG_MIN_TEXT_CHARS', 50, 1, 100000),
);
const DEFAULT_SEARCH_RESULTS = Math.floor(
  readNumberSetting('RAG_SEARCH_K', 10, 1, 20),
);

const removeUnregisteredUpload = async filePath => {
  try {
    await unlink(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
};

const mapDocument = row => ({
  documentId: row.documentId,
  userId: row.userId,
  title: row.title,
  mimeType: row.mimeType,
  byteSize: Number(row.byteSize),
  status: row.status,
  errorMessage: row.errorMessage,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
  storagePath: row.storagePath,
});

export const chunkDocumentText = (
  text,
  chunkSize = CHUNK_SIZE,
  overlap = CHUNK_OVERLAP,
) => {
  const normalizedText = text.replace(/\s+/g, ' ').trim();
  if (!normalizedText) return [];
  if (chunkSize <= 0 || overlap < 0 || overlap > Math.floor(chunkSize / 2)) {
    throw new RangeError('Chunk overlap must not exceed half of the chunk size.');
  }

  const chunks = [];
  let start = 0;
  while (start < normalizedText.length) {
    let end = Math.min(start + chunkSize, normalizedText.length);
    if (end < normalizedText.length) {
      const boundary = normalizedText.lastIndexOf(' ', end);
      if (boundary > start + Math.max(Math.floor(chunkSize * 0.6), overlap)) {
        end = boundary;
      }
    }
    const chunk = normalizedText.slice(start, end).trim();
    if (chunk) chunks.push(chunk);
    if (end === normalizedText.length) break;
    start = end - overlap;
  }
  return chunks;
};


export const listDocumentsForUserService = async userId => {
  const rows = await safeExecute(
    `SELECT
       document_id AS documentId,
       user_id AS userId,
       title,
       mime_type AS mimeType,
       storage_path AS storagePath,
       byte_size AS byteSize,
       status,
       error_message AS errorMessage,
       created_at AS createdAt,
       updated_at AS updatedAt
     FROM documents
     WHERE user_id = ?
     ORDER BY created_at DESC`,
    [userId],
  );
  return rows.map(mapDocument);
};

