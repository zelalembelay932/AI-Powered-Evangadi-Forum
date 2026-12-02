import express from "express";
import { authenticateUser } from "../../middleware/authentication.js";
import {
  createDocumentController,
} from "./rag.controller.js";
import { createDocumentMulterErrorHandler } from "./rag.upload.config.js";

const router = express.Router();

router.use(authenticateUser);

router.post(
  "/documents",
  createDocumentMulterErrorHandler,
  createDocumentController,
);

export default router;
