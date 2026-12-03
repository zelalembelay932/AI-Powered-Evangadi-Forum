import { StatusCodes } from 'http-status-codes';
import {
  searchInDocumentService,
} from './rag.service.js';
export const searchInDocumentController = async (req, res, next) => {
  try {
    const data = await searchInDocumentService({
      documentId: req.params.documentId,
      userId: req.user.id,
      query: req.query.query,
      k: req.query.k,
    });
    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Ranked chunk excerpts.',
      data,
    });
  } catch (error) {
    next(error);
  }
};
