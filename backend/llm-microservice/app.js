import express from "express";
import cors from "cors";
import chatRoutes from "./src/routes/chatRoutes.js";

const app = express();

// basic middlewares
app.use(express.json());
app.use(cors());

app.use("/api/chat", chatRoutes);

export default app;
