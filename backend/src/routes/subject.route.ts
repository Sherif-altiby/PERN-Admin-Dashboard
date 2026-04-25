import express from "express";
import { subjectsController } from "../controllers/subject.controller";

const router = express.Router();

router.get("/", subjectsController);

export default router;