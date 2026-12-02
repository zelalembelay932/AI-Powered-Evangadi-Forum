import jwt from 'jsonwebtoken';
import { UnauthenticatedError } from '../utils/errors/index.js';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}

export const authenticateUser = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthenticatedError('Authentication invalid');
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = {
      id: payload.id,
      firstName: payload.firstName,
      lastName: payload.lastName,
    };
    next();
  } catch (error) {
    throw new UnauthenticatedError('Authentication invalid');
  }
};

// `Authorization: Bearer <JWT>` is required. jwt.verify() validates the signature and expiry using JWT_SECRET.

// The middleware places the decoded identity on req.user so the controller can use req.user.id. 

// Do not accept userId from a public request body when the authenticated ID is available.

