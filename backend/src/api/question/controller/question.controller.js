import { StatusCodes } from 'http-status-codes';
// StatusCodes is an object provided by the http-status-codes npm package.
import {
  createQuestionWithVectorService,
  getSimilarQuestionsService,
  getQuestionsService,
  searchQuestionsSemanticService,
  getSingleQuestionService,
  updateQuestionService,
} from '../service/question.service.js';
import {
  generateQuestionDraftCoachService,
  assessAnswerAgainstQuestionService,
} from '../service/geminiTextCoach.service.js';

/**
 * Handles creating a new question.
 *
 * @param {import('express').Request} req - The Express request object.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - The Express next function.
 * @returns {Promise<void>}
 */
export const createQuestionController = async (req, res, next) => {
  // An Express handler that can await asynchronous service/database work.
// req  =>	Information coming from the client
// res =>	How to send the response
// next =>	How to continue middleware processing or handle errors
  try {
    const { title, content } = req.body;
    // Destructures the JSON request body fields
    const result = await createQuestionWithVectorService({
      // This calls the function you imported from question.service.js.
      // Its job is to create a question and generate the vector embedding.
      userId: req.user.id, // author id (authenticated user)
      // our backend authentication middleware verifies the JWT token and attaches the decoded user's information
      title,
      content,
    });

    res.status(StatusCodes.CREATED).json({
      success: true,
      message: "Question posted successfully.",
      data: result.question,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Handles listing questions with optional search filtering. Max 100 records.
 *
 * @param {import('express').Request} req - The Express request object.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - The Express next function.
 * @returns {Promise<void>}
 */
export const getQuestionsController = async (req, res, next) => {
  try {
    const filters = {
      search: req.query.search,
      mine: req.query.mine,
      userId: req.user.id, // Pass the authenticated user's ID

// search	  Keyword to search for
// mine	   Whether the user wants only their questions
// userId	  ID of the authenticated user
    };

    const result = await getQuestionsService(filters);

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Questions fetched successfully.',
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Handles fetching a single question with answers. Max 100 answers.
 *
 * @param {import('express').Request} req - The Express request object.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - The Express next function.
 * @returns {Promise<void>}
 */
export const getSingleQuestionController = async (req, res, next) => {
  try {
    const { questionHash } = req.params;
    //What is req.params

    // What is the difference?
    // Expression	Information source	Example
    // req.body	     Request body	JSON submitted by POST
    // req.query	   URL query string	?search=React
    // req.params	   Dynamic URL segment	/questions/:questionHash
    // Suppose our request is:
    // GET /api/questions/a1b2c3d4e5f67890

    // Eight random bytes become 16 hexadecimal characters.
    // The application uses that hash as a public-looking identifier for the question route.
    const result = await getSingleQuestionService({
      questionHash,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Question fetched successfully.",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Handles updating a question's title and content (author only).
 *
 * @param {import('express').Request} req - The Express request object.
 * @param {import('express').Response} res - The Express response object.
 * @param {import('express').NextFunction} next - The Express next function.
 * @returns {Promise<void>}
 */
export const updateQuestionController = async (req, res, next) => {
  try {
    const { questionHash } = req.params;
    const { title, content } = req.body;
    const result = await updateQuestionService({
      questionHash,
      userId: req.user.id,
      title,
      content,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Question updated successfully.',
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const searchQuestionsSemanticController = async (req, res, next) => {
  try {
    const result = await searchQuestionsSemanticService({
      query: req.query.query,
      // This extracts the search text from the URL.
          // eg
          // GET /api/questions/search?query=How%20can%20I%20connect%20a%20frontend%20to%20a%20backend
      // Express makes the decoded value available through:
            // req.query.query
      // The value is:      
        // "How can I connect a frontend to a backend"

    // This is the text that Gemini will convert into a vector embedding.


      k: req.query.k ? Number(req.query.k) : 5,
      // This is an example of JavaScript's ternary operator.
      // condition ? valueIfTrue : valueIfFalse
      threshold:
        req.query.threshold !== undefined
          ? Number(req.query.threshold)
          : undefined,
    });
    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Semantic search completed successfully.',
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getSimilarQuestionsController = async (req, res, next) => {
  try {
    const result = await getSimilarQuestionsService({
      questionHash: req.params.questionHash,
      k: req.query.k ? Number(req.query.k) : 5,
      threshold:
        req.query.threshold !== undefined
          ? Number(req.query.threshold)
          : undefined,
    });
    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Similar questions fetched successfully.',
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Handles AI coaching for a question draft (title + body).
 */
export const generateQuestionDraftCoachController = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    const data = await generateQuestionDraftCoachService({ title, content });
    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Draft suggestions generated.',
      data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Handles AI relevance assessment of an answer draft against a question.
 */
export const assessAnswerAgainstQuestionController = async (req, res, next) => {
  try {
    const { questionHash } = req.params;
    const { answerText } = req.body;
    const { question } = await getSingleQuestionService({ questionHash });
    const data = await assessAnswerAgainstQuestionService({
      questionTitle: question.title,
      questionContent: question.content,
      answerText,
    });
    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Answer fit assessed.',
      data,
    });
  } catch (error) {
    next(error);
  }
};