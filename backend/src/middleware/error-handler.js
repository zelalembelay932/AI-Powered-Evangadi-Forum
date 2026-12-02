import { StatusCodes } from "http-status-codes";

export const errorHandler = (err, req, res, next) => {
  let customError = {
    statusCode: err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
    msg: err.message || "Something went wrong try again later",
  };

  if (err?.code === "ER_DUP_ENTRY") {
    customError.statusCode = StatusCodes.BAD_REQUEST;
    customError.msg = "Duplicate value entered for a unique field";
  }

  return res.status(customError.statusCode).json({ msg: customError.msg });
};

// The error handler sends JSON `{ msg }`. 

// If the error has statusCode, it uses it; otherwise it returns 500. 
// ER_DUP_ENTRY is translated into a 400 duplicate-value message. 

// The custom error classes define 400, 401, 404 and 503 statuses.

