import {
  searchInDocumentController,
} from './rag.controller.js';
import { createDocumentMulterErrorHandler } from './rag.upload.config.js';
import {
  searchDocumentValidation,
} from './rag.validation.js';


router.get(
  '/documents/:documentId/search',
  searchDocumentValidation,
  searchInDocumentController,
);