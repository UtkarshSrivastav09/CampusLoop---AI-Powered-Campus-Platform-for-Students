import "./loadEnv.js"; // must stay first: loads backend/.env before anything reads process.env
import connectDb from "./config/DB.js";
import { app } from "./app.js";
import {
  server,
  initSocketAdapter,
  closeSocketAdapter,
} from "./socket.js";
import { logger } from "./config/logger.js";
import { initRedis, closeRedis } from "./config/redis.js";
import { stopJobSyncQueue } from "./queues/jobQueue.js";
import { startJobSync } from "./services/jobFetch.services.js";

const PORT = process.env.PORT || 4000;

// Connect the DB before accepting traffic. Demo data is seeded ONLY via
// `npm run seed` (backend/seed/demoSeeder.js) — never on server startup.
const startServer = async () => {
  await connectDb();
  const redisClient = await initRedis();
  await initSocketAdapter(redisClient);
  startJobSync(); // auto-fetch live jobs via queue + every JOB_SYNC_INTERVAL_HOURS

  server.listen(PORT, () => {
    logger.info({ port: PORT }, `server is running on this PORT ${PORT}`);
  });
};

const shutdown = async (signal) => {
  logger.info({ signal }, "Graceful shutdown initiated");
  stopJobSyncQueue();
  await closeSocketAdapter();
  await closeRedis();
  server.close(() => {
    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();

export { app, server };
