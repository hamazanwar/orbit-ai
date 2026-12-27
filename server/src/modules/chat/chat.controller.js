
import mongoose from "mongoose";
import { z } from "zod";

import Chat from "./chat.model.js";
import Message from "./message.model.js";

import {
  generateChatResponse,
  generateChatMetadata,
} from "./chat.service.js";

import {
  estimateMessagesTokens,
  trimMessagesByTokenLimit,
} from "../../utils/tokenCounter.js";

// Validate incoming chat requests
const chatSchema = z.object({
  message: z.string().trim().min(1).max(4000),
  chatId: z.string().nullable().optional(),
});

export const sendMessage = async (req, res) => {
  try {
    // 1. Validate incoming request
    

    const validation = chatSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid message.",
      });
    }

    const { message, chatId } = validation.data;

    // 2. Find existing chat or create a new one
    let chat;

    if (chatId) {
      if (!mongoose.Types.ObjectId.isValid(chatId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid chat ID.",
        });
      }

      chat = await Chat.findOne({
        _id: chatId,
        userId: req.user.sub,
      });

      if (!chat) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found.",
        });
      }
    } else {
      chat = await Chat.create({
        title: message.slice(0, 50),
        userId: req.user.sub,
      });
    }

    // 3. Save user's message
    await Message.create({
      chatId: chat._id,
      role: "user",
      content: message,
    });

    console.log("User message saved successfully");

    // 4. Retrieve conversation history
    const previousMessages = await Message.find({
      chatId: chat._id,
    })
      .sort({ createdAt: 1 })
      .select("role content");

    // 5. Calculate token usage
    const estimatedTokens = estimateMessagesTokens(
      previousMessages
    );

    console.log(
      "Total conversation tokens:",
      estimatedTokens
    );

    // 6. Trim conversation history
    const trimmedMessages = trimMessagesByTokenLimit(
      previousMessages,
      4000
    );

    console.log(
      "Messages before trimming:",
      previousMessages.length
    );

    console.log(
      "Messages after trimming:",
      trimmedMessages.length
    );

    // 7. Generate Gemini response
    const result = generateChatResponse(
      trimmedMessages.map((item) => ({
        role: item.role,
        content: item.content,
      }))
    );

    // 8. Configure SSE response
    res.setHeader(
      "Content-Type",
      "text/event-stream; charset=utf-8"
    );

    res.setHeader(
      "Cache-Control",
      "no-cache, no-transform"
    );

    res.setHeader("Connection", "keep-alive");

    res.setHeader(
      "X-Chat-Id",
      chat._id.toString()
    );

    res.flushHeaders();

    let assistantResponse = "";

    // 9. Stream Gemini response using SSE
    for await (const chunk of result.textStream) {
      assistantResponse += chunk;

      res.write(
        `data: ${JSON.stringify({
          text: chunk,
        })}\n\n`
      );
    }

    // 10. Extract conversation metadata
    let metadata = {};

    if (assistantResponse.trim()) {
      try {
        metadata = await generateChatMetadata(
          message,
          assistantResponse
        );

        console.log("Metadata extracted:", metadata);

      } catch (metadataError) {
        console.error(
          "Metadata extraction failed:",
          metadataError.message
        );
      }

      // 11. Save assistant response and metadata
      await Message.create({
        chatId: chat._id,
        role: "assistant",
        content: assistantResponse,
        metadata,
      });

      console.log(
        "Assistant message and metadata saved"
      );
    }

    // 12. Update conversation activity
    chat.lastMessageAt = new Date();

    await chat.save();

    // 13. Send completion event
    res.write(
      `event: done\ndata: ${JSON.stringify({
        success: true,
      })}\n\n`
    );

    // 14. Close SSE connection
    res.end();

  } catch (error) {
    console.error("Chat controller error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Failed to process chat message.",
      });
    }

    // Send an SSE error if headers were already sent
    if (!res.destroyed && !res.writableEnded) {
      res.write(
        `event: error\ndata: ${JSON.stringify({
          success: false,
          message: "Failed to process chat response.",
        })}\n\n`
      );

      res.end();
    }
  }
};

// Get all conversations for the current user
export const getAllChats = async (req, res) => {
  try {
    const chats = await Chat.find({
      userId: req.user.sub,
    })
      .sort({ lastMessageAt: -1 })
      .select("_id title lastMessageAt createdAt updatedAt");

    return res.status(200).json({
      success: true,
      chats,
    });
  } catch (error) {
    console.error("Get chats error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve conversations.",
    });
  }
};

// Get all messages from a selected conversation
export const getChatMessages = async (req, res) => {
  try {
    const { chatId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID.",
      });
    }

    const chat = await Chat.findOne({
      _id: chatId,
      userId: req.user.sub,
    });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found.",
      });
    }

    const messages = await Message.find({
      chatId: chat._id,
    })
      .sort({ createdAt: 1 })
      .select("_id role content metadata createdAt");

    return res.status(200).json({
      success: true,
      chat,
      messages,
    });
  } catch (error) {
    console.error("Get messages error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve conversation messages.",
    });
  }
};
