import express from 'express';
import { authenticateUser } from '../../middleware/authentication.js';
import {
  
  listDocumentsController,
  
} from './rag.controller.js'

import {
  
} from './rag.validation.js';

const router = express.Router();

router.use(authenticateUser);


router.get('/documents', listDocumentsController);


export default router;
