import { logger } from "../config/logger.js";
import { getRedisClient } from "../config/redis.js";

const QUEUE_KEY = "campussync:queue:jobsync";
const ONE_HOUR_MS = 60 * 60 * 1000;

const queueState = {
  backend: "memory",
  isProcessing: false,
  runs: 0,
  failures: 0,
  lastRunAt: null,
  lastSuccessAt: null,
  lastError: null,
  lastResult: null,
};

let intervalHandle = null;

/**
 * Execute an async job handler with exponential-backoff retries.
 */
export async function executeWithRetry(
  taskFn,
  { maxAttempts = 3, baseDelayMs = 250, sleepFn = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}
) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await taskFn(attempt);
      return { result, attempts: attempt };
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        const delayMs = baseDelayMs * 2 ** (attempt - 1);
        logger.warn(
          { attempt, maxAttempts, delayMs, err: err.message },
          "Job queue attempt failed — retrying"
        );
        await sleepFn(delayMs);
      }
    }
  }
  throw lastError;
}

/**
 * Enqueue a job payload into Redis (when connected) or execute directly
 * with retries.
 */
export async function enqueueJobSync(
  syncHandler,
  { reason = "manual", maxAttempts = 3, baseDelayMs = 500 } = {}
) {
  if (queueState.isProcessing) {
    return { queued: false, skipped: true, reason: "already_processing" };
  }

  queueState.isProcessing = true;
  queueState.lastRunAt = new Date().toISOString();

  const payload = JSON.stringify({
    type: "jobs_sync",
    reason,
    enqueuedAt: queueState.lastRunAt,
  });

  const redis = getRedisClient();
  queueState.backend = redis ? "redis" : "memory";

  try {
    if (redis) {
      await redis.lpush(QUEUE_KEY, payload);
      await redis.ltrim(QUEUE_KEY, 0, 49);
    }

    const { result, attempts } = await executeWithRetry(
      () => syncHandler(),
      { maxAttempts, baseDelayMs }
    );

    if (redis) {
      await redis.rpop(QUEUE_KEY);
    }

    queueState.runs += 1;
    queueState.lastSuccessAt = new Date().toISOString();
    queueState.lastError = null;
    queueState.lastResult = { ...result, attempts, reason };

    logger.info(
      { reason, attempts, backend: queueState.backend, ...result },
      "Job sync completed"
    );

    return { queued: true, attempts, result };
  } catch (err) {
    queueState.failures += 1;
    queueState.lastError = err.message;
    logger.error(
      { reason, backend: queueState.backend, err: err.message },
      "Job sync queue failed after retries"
    );
    return { queued: false, error: err.message };
  } finally {
    queueState.isProcessing = false;
  }
}

export function startJobSyncQueue(syncHandler, intervalMs = ONE_HOUR_MS) {
  enqueueJobSync(syncHandler, { reason: "startup" });

  if (intervalHandle) {
    clearInterval(intervalHandle);
  }
  intervalHandle = setInterval(() => {
    enqueueJobSync(syncHandler, { reason: "scheduled" });
  }, intervalMs);

  if (typeof intervalHandle.unref === "function") {
    intervalHandle.unref();
  }
}

export function stopJobSyncQueue() {
  if (intervalHandle) {
    clearInterval(intervalHandle);
    intervalHandle = null;
  }
}

export function getQueueStatus() {
  const redis = getRedisClient();
  return {
    ...queueState,
    backend: redis ? "redis" : "memory",
    scheduled: Boolean(intervalHandle),
  };
}
