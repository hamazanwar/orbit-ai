import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log("Gemini API key loaded:", Boolean(process.env.GEMINI_API_KEY));
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();