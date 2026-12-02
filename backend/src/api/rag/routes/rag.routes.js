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
  createDocumentController,
} from "./rag.controller.js";
import { createDocumentMulterErrorHandler } from "./rag.upload.config.js";


router.get(
  '/documents/:documentId/search',
  searchDocumentValidation,
  searchInDocumentController,
);
router.use(authenticateUser);

router.post(
  "/documents",
  createDocumentMulterErrorHandler,
  createDocumentController,
);

export default router;
