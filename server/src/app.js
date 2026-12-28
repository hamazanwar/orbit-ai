
import express from "express";
import cors from "cors";

import chatRoutes from "./modules/chat/chat.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://orbit-ai-khaki.vercel.app",
  process.env.CLIENT_URL,
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.error("CORS blocked origin:", origin);

    return callback(new Error("Origin not allowed by CORS"));
  },

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Chat-Id",
  ],

  // IMPORTANT: Allow frontend JavaScript to read chat ID
  exposedHeaders: ["X-Chat-Id"],

  credentials: true,
};

app.use(cors(corsOptions));

app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Orbit API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);

export default app;
