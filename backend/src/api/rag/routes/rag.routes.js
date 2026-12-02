import express from "express";
import { authenticateUser } from "../../middleware/authentication.js";
import {
  createDocumentController,
  queryDocumentController,
} from "./rag.controller.js";
import { createDocumentMulterErrorHandler } from "./rag.upload.config.js";

 import { queryDocumentValidation } from "../validations/rag.validation.js";

const router = express.Router();

router.use(authenticateUser);

router.post(
  "/documents",
  createDocumentMulterErrorHandler,
  createDocumentController,
);

router.post(
  "/documents/:documentId/query",
  authenticateUser,
  queryDocumentValidation,
  queryDocumentController,
);

export default router;
