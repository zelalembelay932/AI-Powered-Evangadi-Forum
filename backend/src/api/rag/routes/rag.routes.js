import {
  searchInDocumentController,
} from './rag.controller.js';
import { createDocumentMulterErrorHandler } from './rag.upload.config.js';
import {
  searchDocumentValidation,
} from './rag.validation.js';
import express from "express";
import { authenticateUser } from "../../middleware/authentication.js";
import {
  
  listDocumentsController,
  
} from './rag.controller.js'

import {
  
} from './rag.validation.js';


router.get(
  '/documents/:documentId/search',
  searchDocumentValidation,
  searchInDocumentController,
);
router.use(authenticateUser);


router.get('/documents', listDocumentsController);


export default router;
