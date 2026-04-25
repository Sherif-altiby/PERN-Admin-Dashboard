import { STATUS_TEXT } from "../constants";
import { errorHandler } from "../middlewares/errorHandler";
import { subjectsService } from "../services/subject.service";

export const subjectsController = errorHandler(async (req, res) => {
    const { search, department, page = 1, limit = 10 } = req.query;

    const result = await subjectsService(search as string, department as string, page as number, limit as number);

    res.status(200).json({status: STATUS_TEXT.SUCCESS, message: "Subjects retrieved successfully", ...result})
})