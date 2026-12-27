
import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log("Starting Orbit backend...");
    console.log("Checking environment variables...");

    console.log(
      "MongoDB URI loaded:",
      Boolean(process.env.MONGO_URI)
    );

    console.log(
      "Gemini API key loaded:",
      Boolean(process.env.GEMINI_API_KEY)
    );

    console.log(
      "JWT secret loaded:",
      Boolean(process.env.JWT_SECRET)
    );

    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log("--------------------------------");
      console.log("Orbit backend is running!");
      console.log(`Port: ${PORT}`);
      console.log("--------------------------------");
    });

  } catch (error) {
    console.error("ORBIT STARTUP FAILED:", error);
    process.exit(1);
  }
};

startServer();
