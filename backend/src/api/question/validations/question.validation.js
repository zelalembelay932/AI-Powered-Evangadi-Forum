import { body, param, query } from "express-validator";
import { validationErrorHandler } from "../../../middleware/validation-handler.js";

export const createQuestionValidation = [
  body("title")
    .notEmpty()
    .withMessage("Question title is required")
    .isString()
    .withMessage("Question title must be a string")
    .isLength({ min: 5, max: 255 })
    .withMessage("Question title must be between 5 and 255 characters")
    .trim(),
  body("content")
    .notEmpty()
    .withMessage("Question content is required")
    .isString()
    .withMessage("Question content must be a string")
    .isLength({ min: 10 })
    .withMessage("Question content must be at least 10 characters")
    .trim(),
  validationErrorHandler,
];

// Validating the title Field

// body("title") => Selects title from req.body.
// .notEmpty()   => Rejects empty/missing title.
    // Checks that the title field exists and is not an empty string (""), null, or undefined.

// .withMessage(...) => 
    // Sets a custom error message that replaces the default express-validator message if .notEmpty() fails.



// .isString() =>  
      //  Ensures the incoming value is a text string rather than a number, boolean, array, or object.

// .isLength({min:5,max:255}) => Requires the title to be 5–255 characters.
    // Enforces that the text length is at least 5 characters and no more than 255 characters.

// .withMessage("Question title must be between 5 and 255 characters"): 
    // Sets the error message if the character count falls outside the 5 to 255 range.


// .trim()  => Trims leading/trailing whitespace.
    // Acts as a sanitizer that removes extra spaces from the beginning and end of the `title` string before passing it to your route handler.

// body("content") => Applies equivalent checks to the question body.


// validationErrorHandler  => Checks validationResult(req); returns 400 on invalid input,
// otherwise continues.




// Validating the content Field

// • body("content"): Targets the content property inside req.body (req.body.content).

// • .notEmpty(): Verifies that content is provided and is not blank.

// • .withMessage("Question content is required"): Sets the custom error message if content is missing.

// • .isString(): Confirms that content is a valid string data type.

// • .withMessage("Question content must be a string"): Sets the error message if a non-string value is sent.

// • .isLength({ min: 10 }): Requires content to be at least 10 characters long, with no upper limit defined.

// • .withMessage("Question content must be at least 10 characters"): Sets the custom error message if the text is shorter than 10 characters.

// • .trim(): Strips leading and trailing whitespace from content.





export const getQuestionsValidation = [
  query("search")
    .optional()
    .isString()
    .withMessage("Search must be a string")
    .trim(),
  query("mine")
    .optional()
    .isBoolean()
    .withMessage("Mine must be a boolean")
    .toBoolean(),
  validationErrorHandler,
];

export const getSingleQuestionValidation = [
  param("questionHash")
    .isString()
    .withMessage("Question hash is required")
    .matches(/^[a-f0-9]{16}$/)
    .withMessage("Question hash must be a 16-character lowercase hex string"),
  validationErrorHandler,
];

export const updateQuestionValidation = [
  param("questionHash")
    .isString()
    .withMessage("Question hash is required")
    .matches(/^[a-f0-9]{16}$/)
    .withMessage("Question hash must be a 16-character lowercase hex string"),
  body("title")
    .notEmpty()
    .withMessage("Question title is required")
    .isString()
    .withMessage("Question title must be a string")
    .isLength({ min: 5, max: 255 })
    .withMessage("Question title must be between 5 and 255 characters")
    .trim(),
  body("content")
    .notEmpty()
    .withMessage("Question content is required")
    .isString()
    .withMessage("Question content must be a string")
    .isLength({ min: 10 })
    .withMessage("Question content must be at least 10 characters")
    .trim(),
  validationErrorHandler,
];

export const searchQuestionsSemanticValidation = [
  query('query')
    .notEmpty()
    .withMessage('query is required')
    .isString()
    .withMessage('query must be a string')
    .isLength({ min: 5 })
    .withMessage('query must be at least 5 characters')
    .trim(),
  query('k')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('k must be between 1 and 20')
    .toInt(),
  query('threshold')
    .optional()
    .isFloat({ min: 0, max: 1 })
    .withMessage('threshold must be between 0 and 1')
    .toFloat(),
  validationErrorHandler,
];

export const getSimilarQuestionsValidation = [
  param('questionHash')
    .isString()
    .withMessage('Question hash is required')
    .matches(/^[a-f0-9]{16}$/)
    .withMessage('Question hash must be a 16-character lowercase hex string'),
  query('k')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('k must be between 1 and 20')
    .toInt(),
  query('threshold')
    .optional()
    .isFloat({ min: 0, max: 1 })
    .withMessage('threshold must be between 0 and 1')
    .toFloat(),
  validationErrorHandler,
];

export const generateQuestionDraftCoachValidation = [
  body('title')
    .optional()
    .isString()
    .withMessage('Question title must be a string')
    .isLength({ max: 255 })
    .withMessage('Question title must not exceed 255 characters')
    .trim(),
  body('content')
    .notEmpty()
    .withMessage('Question content is required')
    .isString()
    .withMessage('Question content must be a string')
    .isLength({ min: 10 })
    .withMessage('Question content must be at least 10 characters')
    .trim(),
  validationErrorHandler,
];

export const assessAnswerAgainstQuestionValidation = [
  param('questionHash')
    .isString()
    .withMessage('Question hash is required')
    .matches(/^[a-f0-9]{16}$/)
    .withMessage('Question hash must be a 16-character lowercase hex string'),
  body('answerText')
    .notEmpty()
    .withMessage('Answer text is required')
    .isString()
    .withMessage('Answer text must be a string')
    .isLength({ min: 20 })
    .withMessage('Answer text must be at least 20 characters for a meaningful fit check')
    .trim(),
  validationErrorHandler,
];
