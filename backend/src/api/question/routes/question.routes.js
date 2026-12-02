import express from "express";
import {
  createQuestionController,
  getSimilarQuestionsController,
  getQuestionsController,
  searchQuestionsSemanticController,
  getSingleQuestionController,
  updateQuestionController,
  generateQuestionDraftCoachController,
  assessAnswerAgainstQuestionController,
} from "../controller/question.controller.js";
import {
  createQuestionValidation,
  getSimilarQuestionsValidation,
  getQuestionsValidation,
  searchQuestionsSemanticValidation,
  getSingleQuestionValidation,
  updateQuestionValidation,
  generateQuestionDraftCoachValidation,
  assessAnswerAgainstQuestionValidation,
} from "../validations/question.validation.js";

import { authenticateUser } from "../../../middleware/authentication.js";

const router = express.Router();

/**
 * @route POST /api/questions
 * @desc Post a new question
 * @access Protected
 */
// Task Name: Create Question & Auto-Embed (T-09)
// https://github.com/Evangadi-Academy/ai-powered-forum-project/blob/main/tasks/backend/question/create-question.md
router.post(
  "/",
  authenticateUser,
  createQuestionValidation,
  createQuestionController,
);

/**
 * @route GET /api/questions
 * @desc Get questions with optional search filtering
 * @access Private
 */
// Task Name: List Questions (T-10)
//  https://github.com/Evangadi-Academy/ai-powered-forum-project/blob/main/tasks/backend/question/list-questions.md
https: 

router.get(
  "/",
  authenticateUser,
  getQuestionsValidation,
  getQuestionsController,
);

/**
 * @route GET /api/questions/search
 * @desc Semantic search for question using vector embeddings based on a text query
 * @access private
 */
// Task Name: Semantic Search Questions (T-11)
// https://github.com/Evangadi-Academy/ai-powered-forum-project/blob/main/tasks/backend/question/search-questions.md

router.get(
  '/search',
  authenticateUser,
  searchQuestionsSemanticValidation,
  searchQuestionsSemanticController,
);

/**
 * @route POST /api/questions/draft-coach
 * @desc AI suggestions for a question draft (title + body)
 * @access Private
 */
// Task Name: AI Question Draft Coach (T-17)
// http://github.com/Evangadi-Academy/ai-powered-forum-project/blob/main/tasks/backend/question/draft-coach.md

router.post(
  '/draft-coach',
  authenticateUser,
  generateQuestionDraftCoachValidation,
  generateQuestionDraftCoachController,
);


/**
 * @route GET /api/questions/:questionHash/similar
 * @desc Get similar questions based on vector embeddings
 * @access Private
 */
// Task Name: Find Similar Questions (T-11)
// https://github.com/Evangadi-Academy/ai-powered-forum-project/blob/main/tasks/backend/question/similar-questions.md
router.get(
  '/:questionHash/similar',
  authenticateUser,
  getSimilarQuestionsValidation,
  getSimilarQuestionsController,
);

/**
 * @route POST /api/questions/:questionHash/answer-fit
 * @desc AI relevance check for an answer draft vs the question
 * @access Private
 */
// Task Name: AI Answer Fit Evaluation (T-18)
// http://github.com/Evangadi-Academy/ai-powered-forum-project/blob/main/tasks/backend/question/answer-fit.md
router.post(
  '/:questionHash/answer-fit',
  authenticateUser,
  assessAnswerAgainstQuestionValidation,
  assessAnswerAgainstQuestionController,
);


/**
 * @route GET /api/questions/:questionHash
 * @desc Get one question with answers
 * @access Private
 */
// Task Name: Get Single Question Details (T-10)
// https://github.com/Evangadi-Academy/ai-powered-forum-project/blob/main/tasks/backend/question/single-question.md
router.get(
  '/:questionHash',
  authenticateUser,
  getSingleQuestionValidation,
  getSingleQuestionController,
);


/**
 * @route PATCH /api/questions/:questionHash
 * @desc Update a question's title and content (author only)
 * @access Private
 */
router.patch(
  '/:questionHash',
  authenticateUser,
  updateQuestionValidation,
  updateQuestionController,
);


export default router;






