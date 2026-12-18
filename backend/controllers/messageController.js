import Conversation from "../models/Conversation.model.js";
import Message from "../models/message.model.js";
import UserModel from "../models/User.Models.js";
import { io } from "../socket.js";
import mongoose from "mongoose";
import uploadOnCloudinary from "../config/cloudinary.js";

export const sendMessage = async (req, res) => {
  try {
    const sender = String(req.userId);
    const { receiver } = req.params;
    const rawMessage = typeof req.body?.message === "string" ? req.body.message.trim() : "";

    if (!mongoose.Types.ObjectId.isValid(receiver)) {
      return res.status(400).json({ success: false, msg: "Invalid receiver ID" });
    }

    if (sender === String(receiver)) {
      return res.status(400).json({ success: false, msg: "Cannot send a message to yourself" });
    }

    if (!rawMessage && !req.file) {
      return res.status(400).json({ success: false, msg: "Message text or image is required" });
    }

    let image = "";
    if (req.file) {
      const uploaded = await uploadOnCloudinary(req.file.path);
      image = typeof uploaded === "string" ? uploaded : uploaded?.secure_url || uploaded?.url || "";
      if (!image) {
        return res.status(502).json({ success: false, msg: "Failed to upload chat image" });
      }
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [sender, receiver] },
    });

    const newMessage = await Message.create({
      sender,
      receiver,
      message: rawMessage,
      image,
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [sender, receiver],
        messages: [newMessage._id],
      });
    } else {
      conversation.messages.push(newMessage._id);
      await conversation.save();
    }

    // Deliver to all connected tabs of receiver and sender
    io.to(String(receiver)).emit("newMessage", newMessage);
    io.to(String(sender)).emit("newMessage", newMessage);

    return res.status(201).json(newMessage);
  } catch (error) {
    console.error("Send message error:", error);
    return res.status(500).json({
      success: false,
      msg: "Failed to send message",
      error: error.message,
    });
  }
};

export const getMessage = async (req, res) => {
  try {
    const sender = String(req.userId);
    const { receiver } = req.params;

    if (!mongoose.Types.ObjectId.isValid(receiver)) {
      return res.status(400).json({ success: false, msg: "Invalid receiver ID" });
    }

    const conversation = await Conversation.findOne({
      participants: { $all: [sender, receiver] },
    }).populate({
      path: "messages",
      options: { sort: { createdAt: 1 } },
    });

    if (!conversation) {
      return res.status(200).json({
        success: true,
        messages: [],
      });
    }

    return res.status(200).json({
      success: true,
      messages: conversation.messages,
    });
  } catch (error) {
    console.log("Error in getMessage:", error);
    return res.status(500).json({
      success: false,
      msg: "Server error",
    });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const userId = String(req.userId);
    const { messageId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return res.status(400).json({ success: false, msg: "Invalid message ID" });
    }

    const msg = await Message.findById(messageId);
    if (!msg) {
      return res.status(404).json({ success: false, msg: "Message not found" });
    }

    if (String(msg.sender) !== userId) {
      return res.status(403).json({ success: false, msg: "You can only delete your own messages" });
    }

    const receiverId = String(msg.receiver);
    await Message.findByIdAndDelete(messageId);
    await Conversation.updateMany(
      { messages: msg._id },
      { $pull: { messages: msg._id } }
    );

    io.to(receiverId).emit("messageDeleted", { messageId });
    io.to(userId).emit("messageDeleted", { messageId });

    return res.status(200).json({ success: true, messageId });
  } catch (error) {
    console.error("Delete message error:", error);
    return res.status(500).json({
      success: false,
      msg: "Failed to delete message",
    });
  }
};

export const getConversations = async (req, res) => {
  try {
    const userId = req.userId;

    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate({
        path: "participants",
        select: "name ProfileImage email phone",
      })
      .populate({
        path: "messages",
        options: { sort: { createdAt: -1 }, limit: 1 },
        select: "message image sender receiver createdAt",
      })
      .sort({ updatedAt: -1 });

    const conversationUsers = conversations
      .map((conv) => {
        const otherUser = (conv.participants || []).find(
          (p) => p?._id?.toString() !== userId?.toString()
        );

        if (!otherUser) return null;

        const lastMessage = conv.messages?.[0] || null;

        return {
          _id: otherUser._id,
          name: otherUser.name,
          profileImage: otherUser.ProfileImage || "",
          email: otherUser.email,
          phone: otherUser.phone,
          lastMessage:
            lastMessage?.message || (lastMessage?.image ? "📷 Image" : ""),
          lastMessageAt: lastMessage?.createdAt || conv.updatedAt,
          conversationId: conv._id,
        };
      })
      .filter(Boolean)
      .sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt));

    return res.status(200).json({
      success: true,
      conversationUsers,
    });
  } catch (error) {
    console.error("Get conversations error:", error);
    return res.status(500).json({
      success: false,
      msg: "Failed to fetch conversations",
      error: error.message,
    });
  }
};

// Get all users (excluding current user)
export const getAllUsers = async (req, res) => {
  try {
    const userId = req.userId;

    const users = await UserModel.find({ _id: { $ne: userId } })
      .select("name email ProfileImage phone")
      .sort({ name: 1 });

    const allUsers = users.map((user) => ({
      _id: user._id,
      name: user.name,
      profileImage: user.ProfileImage || "",
      email: user.email,
      phone: user.phone,
    }));

    return res.status(200).json({
      success: true,
      users: allUsers,
    });
  } catch (error) {
    console.error("Get all users error:", error);
    return res.status(500).json({
      success: false,
      msg: "Failed to fetch users",
      error: error.message,
    });
  }
};
