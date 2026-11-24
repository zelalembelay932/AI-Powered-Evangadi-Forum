// import { StatusCodes } from "http-status-codes";
// import { getQuestionsService } from "../service/question.service.js";

// export const getQuestionsController = async (req, res, next) => {
//   try {
//     const filters = {
//       search: req.query.search,
//       mine: req.query.mine,
//       userId: req.user.id, // Pass the authenticated user's ID
//     };

//     const result = await getQuestionsService(filters);

//     res.status(StatusCodes.OK).json({
//       success: true,
//       message: "Questions fetched successfully.",
//       ...result,
//     });
//   } catch (error) {
//     next(error);
//   }
// };