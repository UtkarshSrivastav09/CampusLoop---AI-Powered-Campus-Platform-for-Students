import http from "http";
import express from "express";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { createAdapter } from "@socket.io/redis-adapter";
import { logger } from "./config/logger.js";

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
  "http://localhost:5173",
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",").map((u) => u.trim()) : []),
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(",").map((u) => u.trim()) : []),
].filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// --- Auth: derive the user from the verified JWT cookie, never from a
// client-supplied query string (that let anyone impersonate any userId).
const getTokenFromSocket = (socket) => {
  const authToken = socket.handshake.auth?.token;
  if (authToken) return authToken;
  const cookieHeader = socket.handshake.headers?.cookie || "";
  const match = cookieHeader.match(/(?:^|;\s*)token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
};

io.use((socket, next) => {
  try {
    const token = getTokenFromSocket(socket);
    if (!token || !process.env.JWT_SECRET) {
      return next(new Error("Unauthorized"));
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded?.userId) return next(new Error("Unauthorized"));
    socket.userId = String(decoded.userId);
    return next();
  } catch {
    return next(new Error("Unauthorized"));
  }
});

// Track multiple active tabs/sockets per userId cleanly
const userSocketMap = new Map();

export const getReciverSocketId = (receiverId) => {
  const set = userSocketMap.get(String(receiverId));
  return set && set.size > 0 ? Array.from(set)[0] : undefined;
};

const emitOnlineUsers = () => {
  io.emit("getOnlineUsers", Array.from(userSocketMap.keys()));
};

io.on("connection", (socket) => {
  const userId = socket.userId;
  if (userId) {
    socket.join(userId);
    if (!userSocketMap.has(userId)) {
      userSocketMap.set(userId, new Set());
    }
    userSocketMap.get(userId).add(socket.id);
  }

  emitOnlineUsers();

  socket.on("typing", ({ receiverId, isTyping } = {}) => {
    if (!userId || !receiverId) return;
    io.to(String(receiverId)).emit("userTyping", {
      senderId: userId,
      isTyping: Boolean(isTyping),
    });
  });

  socket.on("disconnect", () => {
    if (userId && userSocketMap.has(userId)) {
      const sockets = userSocketMap.get(userId);
      sockets.delete(socket.id);
      if (sockets.size === 0) {
        userSocketMap.delete(userId);
      }
    }
    emitOnlineUsers();
  });
});

let redisSubClient = null;

/**
 * Attach @socket.io/redis-adapter when a live Redis client is available so
 * Socket.IO rooms and broadcasts scale across multiple backend instances.
 */
export async function initSocketAdapter(redisClient) {
  if (!redisClient) return false;
  try {
    const subClient = redisClient.duplicate();
    await subClient.connect();
    io.adapter(createAdapter(redisClient, subClient));
    redisSubClient = subClient;
    logger.info({ backend: "redis-adapter" }, "Socket.IO Redis adapter enabled");
    return true;
  } catch (err) {
    logger.warn(
      { err: err.message },
      "Socket.IO Redis adapter unavailable — using in-memory adapter"
    );
    return false;
  }
}

export async function closeSocketAdapter() {
  if (redisSubClient) {
    const sub = redisSubClient;
    redisSubClient = null;
    try {
      await sub.quit();
    } catch {
      try {
        sub.disconnect();
      } catch {
        // ignore
      }
    }
  }
}

export { app, server, io };
