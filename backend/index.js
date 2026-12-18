import "./loadEnv.js"; // must stay first: loads backend/.env before anything reads process.env
import express from "express"
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import connectDb from "./config/DB.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRouter from "./routes/userRoutes.js";
import notesRouter from "./routes/generateRoute.js";
import itemRouter from "./routes/itemRoutes.js";
import marketplaceRouter from "./routes/MarketRoues.js";

import { app, server } from './socket.js';
import messageRouter from './routes/messageRoutes.js';
import interviewRouter from './routes/interviewRoute.js';
import jobRouter from './routes/jobRoutes.js';
import { startJobSync } from './services/jobFetch.services.js';

const backendDir = path.dirname(fileURLToPath(import.meta.url));

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));
app.use(cookieParser());
app.use("/uploads", express.static(path.join(backendDir, "public", "uploads")));

const allowedOrigins = [
  "http://localhost:5173",
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",").map((u) => u.trim()) : []),
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(",").map((u) => u.trim()) : []),
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

// --- Rate limiting -------------------------------------------------------
// General safety net for the whole API.
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later" },
});
// Strict limit on credential endpoints (brute-force protection).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts, please try again later" },
});
// AI endpoints burn third-party API quota, so they get a tighter budget.
const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "AI usage limit reached, please try again later" },
});

app.use("/api/", generalLimiter);
app.use(["/api/user/login", "/api/user/register", "/api/user/google-login", "/api/user/google-register"], authLimiter);
app.use(["/api/notes/generate-notes", "/api/interview/generate-questions", "/api/interview/resume"], aiLimiter);

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    uptime: Math.round(process.uptime()),
  });
});

app.get("/", (req, res) => {
    res.send("server is running... ")
})

const PORT = process.env.PORT || 4000;

app.use("/api/user", userRouter);
app.use("/api/notes", notesRouter);
app.use("/api/item", itemRouter);
app.use("/api/marketplace", marketplaceRouter);
app.use("/api/message", messageRouter);
app.use("/api/interview", interviewRouter)
app.use("/api/jobs", jobRouter);

// --- 404 + central error handler -----------------------------------------
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err?.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE" ? "File is too large" : err.message;
    return res.status(400).json({ message });
  }
  if (err?.status) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err?.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Not allowed by CORS" });
  }
  console.error("Unhandled error:", err);
  return res.status(500).json({ message: "Server error" });
});

// Connect the DB before accepting traffic. Demo data is seeded ONLY via
// `npm run seed` (backend/seed/demoSeeder.js) — never on server startup.
const startServer = async () => {
  await connectDb();
  startJobSync(); // auto-fetch live jobs on startup + every JOB_SYNC_INTERVAL_HOURS
  server.listen(PORT, () => {
    console.log(`server is running on this PORT ${PORT}`);
  });
};

startServer();
