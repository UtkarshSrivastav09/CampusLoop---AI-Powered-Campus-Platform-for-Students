import http from "http";
import express from "express";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "https://campus-sync-gamma.vercel.app",
  "https://campus-6p6zc6860-pranshuchauhan149-gmailcoms-projects.vercel.app",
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

const userSocketMap = {};
export const getReciverSocketId = (receiverId) => {
  return userSocketMap[receiverId];
};

io.on("connection", (socket) => {
  const userId = socket.userId;
  if (userId) {
    userSocketMap[userId] = socket.id;
  }

  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect", () => {
    if (userId && userSocketMap[userId] === socket.id) {
      delete userSocketMap[userId];
    }
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export { app, server, io };
