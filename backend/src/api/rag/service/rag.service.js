export const searchInDocumentService = async ({
  documentId,
  userId,
  query,
  k = DEFAULT_SEARCH_RESULTS,
}) => {
  await assertOwnedDocument(documentId, userId, { requireReady: true });
  const queryEmbedding = await generateQuestionEmbedding(query, {
    taskType: 'RETRIEVAL_QUERY',
  });
  const rows = await safeExecute(
    `SELECT
       c.chunk_id AS chunkId,
       c.chunk_index AS chunkIndex,
       c.content,
       v.embedding
     FROM document_chunks c
     JOIN document_chunk_vectors v ON v.chunk_id = c.chunk_id
     WHERE c.document_id = ? AND v.status = 'ready'`,
    [documentId],
  );

  const rankedChunks = [];
  for (const row of rows) {
    try {
      const embedding =
        typeof row.embedding === 'string'
          ? JSON.parse(row.embedding)
          : row.embedding;
      const score = calculateCosineSimilarity(
        queryEmbedding.embedding,
        embedding,
      );
      if (score >= RAG_SIMILARITY_THRESHOLD) {
        rankedChunks.push({ ...row, score });
      }
    } catch (error) {
      console.warn(`Skipping invalid vector for chunk ${row.chunkId}:`, error);
    }
  }

  rankedChunks.sort((a, b) => b.score - a.score);
  return {
    query,
    results: rankedChunks.slice(0, Math.min(Number(k) || 5, 20)).map(row => ({
      chunkId: row.chunkId,
      chunkIndex: row.chunkIndex,
      score: Number(row.score.toFixed(6)),
      excerpt: row.content,
    })),
  };
};
};

const generateGroundedAnswer = async ({ query, results }) => {
  if (!GEMINI_API_KEY) {
    throw new ServiceUnavailableError(
      'AI document answers are not configured on this server.',
    );
  }
  const context = results
    .map(
      (result, index) =>
        `[${index + 1}] Chunk ${result.chunkIndex}:\n${result.excerpt}`,
    )
    .join('\n\n');
  const prompt = `Answer the user's question using only the document excerpts below.
If the excerpts do not contain the answer, say that the document does not provide enough information.
Do not use outside knowledge. Cite supporting excerpts inline using [1], [2], etc.

DOCUMENT EXCERPTS:
${context}

USER QUESTION:
${query}`;

  try {
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: GEMINI_TEXT_MODEL,
      contents: prompt,
      config: { maxOutputTokens: 1200, temperature: 0.2 },
    });
    if (typeof response.text !== 'string' || !response.text.trim()) {
      throw new Error('Gemini returned an empty answer.');
    }
    return response.text.trim();
  } catch (error) {
    console.error('RAG answer generation failed:', error);
    throw new ServiceUnavailableError(
      'AI document answers are temporarily unavailable.',
    );
  }
};

export const queryDocumentService = async ({
  documentId,
  userId,
  query,
  k = DEFAULT_SEARCH_RESULTS,
}) => {
  const search = await searchInDocumentService({
    documentId,
    userId,
    query,
    k,
  });
  if (search.results.length === 0) {
    return {
      answer:
        'I could not find relevant information for that question in this document.',
      citations: [],
      chunksUsed: [],
    };
  }

  const answer = await generateGroundedAnswer({
    query,
    results: search.results,
  });
  return {
    answer,
    citations: search.results.map((result, index) => ({
      ref: index + 1,
      chunkIndex: result.chunkIndex,
    })),
    chunksUsed: search.results.map(result => result.chunkId),
  };
};

export const deleteDocumentService = async ({ documentId, userId }) => {
  const document = await assertOwnedDocument(documentId, userId);
  const absolutePath = resolveRagStoragePath(document.storagePath);
  try {
    await unlink(absolutePath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  await safeExecute(
    'DELETE FROM documents WHERE document_id = ? AND user_id = ?',
    [documentId, userId],
  );
  return { id: Number(documentId) };
};
