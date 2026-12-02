import { StatusCodes } from "http-status-codes";
import {
  createDocumentFromUploadService,
} from "./rag.service.js";

export const createDocumentController = async (req, res, next) => {
  try {
    const data = await createDocumentFromUploadService({
      file: req.file,
      userId: req.user.id,
    });
    res.status(StatusCodes.CREATED).json({
      success: true,
      message:
        data.status === "ready"
          ? "Document uploaded and processed."
          : "Document uploaded, but processing failed.",
      data,
    });
  } catch (error) {
    next(error);
  }
};
