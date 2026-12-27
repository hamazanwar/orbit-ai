import express from "express";
import cors from "cors";
import chatRoutes from "./modules/chat/chat.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";

const app = express();
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  exposedHeaders: ["X-Chat-Id"],
}));
app.use(express.json({ limit: "1mb" }));
app.get("/", (req, res) => res.json({ success: true, message: "Orbit API is running" }));
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
export default app;
