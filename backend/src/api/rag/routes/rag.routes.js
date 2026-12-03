import express from "express";
// why we need to register seven RAG API operations and connect each one to its controller.
import { authenticateUser } from "../../middleware/authentication.js";
import {
  createDocumentController,
  getDocumentFileController,
  getDocumentMetaController,
  listDocumentsController,
  queryDocumentController,
  searchInDocumentController,
} from "./rag.controller.js";
import { createDocumentMulterErrorHandler } from "./rag.upload.config.js";
import {
  documentIdParamValidation,
  queryDocumentValidation,
  searchDocumentValidation,
} from "./rag.validation.js";

const router = express.Router();

router.use(authenticateUser);
// our RAG controllers depend on req.user.id
// userId: req.user.id
// This is how your backend identifies the user who uploaded a document.

router.post(
  "/documents",
  createDocumentMulterErrorHandler,
  createDocumentController,
);

router.get("/documents", listDocumentsController);

router.get(
  "/documents/:documentId/search",
  searchDocumentValidation,
  searchInDocumentController,
);

router.post(
  "/documents/:documentId/query",
  queryDocumentValidation,
  queryDocumentController,
);

router.get(
  "/documents/:documentId/file",
  documentIdParamValidation,
  getDocumentFileController,
);



router.get(
  "/documents/:documentId",
  documentIdParamValidation,
  getDocumentMetaController,
);

export default router;
