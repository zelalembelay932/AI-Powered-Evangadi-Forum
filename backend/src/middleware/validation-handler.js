import { validationResult } from 'express-validator';
// express-validator stores validation results for the request
import { BadRequestError } from '../utils/errors/index.js';

export const validationErrorHandler = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => err.msg);
    throw new BadRequestError(errorMessages.join('. '));
  }
  next();
};

// validationResult(req) 
    // If any exist, the middleware throws a 400 error; otherwise next() lets execution continue