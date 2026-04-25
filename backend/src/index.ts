import cors from "cors";
import express, { RequestHandler } from 'express';
import { Request, Response, NextFunction } from 'express';
import subjectRouter from "./routes/subject.route"; 

const app = express();
app.use(cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

const PORT = 5000;

app.use(express.json());



// Routes
app.use("/api/subjects", subjectRouter);

 
// Golbal error handeller
app.use((error: any, req: Request, res: Response, next: NextFunction) => {
  res.status(error.statusCode || 500).json({ status: error.statusType, message: error.message, data: null });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});