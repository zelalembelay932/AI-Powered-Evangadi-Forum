import { StatusCodes } from 'http-status-codes';
import {
 
  listDocumentsForUserService,
 
} from './rag.service.js';


export const listDocumentsController = async (req, res, next) => {
  try {
    const data = await listDocumentsForUserService(req.user.id);
    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Documents fetched successfully.',
      data,
    });
  } catch (error) {
    next(error);
  }
};

