import express from "express";
// 3 ደረጃ ወደ ላይ ወጥቶ src/middleware/authentication.js-ን ያገኛል
import { authenticateUser } from "../../../middleware/authentication.js";
// 1 ደረጃ ወደ ላይ ወጥቶ ወደ controller, config, validations ይገባል
import {
  createDocumentController,
  deleteDocumentController,
  getDocumentFileController,
  getDocumentMetaController,
  listDocumentsController,
  queryDocumentController,
  searchInDocumentController,
} from "../controller/rag.controller.js";
import { createDocumentMulterErrorHandler } from "../config/rag.upload.config.js";
import {
  documentIdParamValidation,
  queryDocumentValidation,
  searchDocumentValidation,
} from "../validations/rag.validation.js";

const router = express.Router();

router.use(authenticateUser);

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
router.delete(
  "/documents/:documentId",
  documentIdParamValidation,
  deleteDocumentController,
);
router.get(
  "/documents/:documentId",
  documentIdParamValidation,
  getDocumentMetaController,
);

export default router;
