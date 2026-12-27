import express from "express";
import User from "./user.model.js";
import Chat from "../chat/chat.model.js";
import { hashPassword, verifyPassword, createToken } from "./auth.utils.js";
import requireAuth from "./auth.middleware.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (name.length < 2 || name.length > 60) return res.status(400).json({ success: false, message: "Name must be 2–60 characters." });
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ success: false, message: "Enter a valid email address." });
    if (password.length < 8) return res.status(400).json({ success: false, message: "Password must contain at least 8 characters." });
    if (await User.findOne({ email })) return res.status(409).json({ success: false, message: "An account with this email already exists." });
    const isFirstAccount = (await User.countDocuments()) === 0;
    const user = await User.create({ name, email, passwordHash: await hashPassword(password) });
    // Transfer legacy shared-owner chats to the first account so existing history is retained.
    if (isFirstAccount) await Chat.updateMany({ userId: "default-user" }, { $set: { userId: user._id.toString() } });
    return res.status(201).json({ success: true, token: createToken(user), user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "An account with this email already exists." });
    console.error("Registration error:", error);
    return res.status(500).json({ success: false, message: "Could not create your account." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return res.status(401).json({ success: false, message: "Incorrect email or password." });
    }
    return res.json({ success: true, token: createToken(user), user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ success: false, message: "Could not log in." });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.sub).select("name email");
  if (!user) return res.status(401).json({ success: false, message: "Account not found." });
  res.json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
});

export default router;
