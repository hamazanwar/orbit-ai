import express from "express";
import requireAuth from "../auth/auth.middleware.js";
import { sendMessage, getAllChats, getChatMessages } from "./chat.controller.js";

const router = express.Router();
router.use(requireAuth);
router.post("/", sendMessage);
router.get("/", getAllChats);
router.get("/:chatId", getChatMessages);
export default router;
