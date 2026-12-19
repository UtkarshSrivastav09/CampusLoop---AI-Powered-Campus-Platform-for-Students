import Redis from "ioredis";
import { logger } from "./logger.js";

const MAX_MEMORY_ENTRIES = 500;
const memoryStore = new Map();

let redisClient = null;
let redisReady = false;
let redisErrorLogged = false;

function buildRedisOptions() {
  return {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    connectTimeout: 4000,
    retryStrategy(times) {
      if (times > 3) return null;
      return Math.min(times * 400, 1500);
    },
  };
}

function pruneMemoryCache() {
  const now = Date.now();
  for (const [key, entry] of memoryStore.entries()) {
    if (entry.expiresAt <= now) {
      memoryStore.delete(key);
    }
  }
  while (memoryStore.size >= MAX_MEMORY_ENTRIES) {
    const oldestKey = memoryStore.keys().next().value;
    if (!oldestKey) break;
    memoryStore.delete(oldestKey);
  }
}

/**
 * Initialize optional Redis connection from REDIS_URL.
 * Falls back cleanly to in-memory TTL caching when absent or unreachable.
 */
export async function initRedis(url = process.env.REDIS_URL) {
  const targetUrl = typeof url === "string" ? url.trim() : "";
  if (!targetUrl) {
    redisReady = false;
    return null;
  }

  if (redisClient && redisReady) {
    return redisClient;
  }

  const client = new Redis(targetUrl, buildRedisOptions());
  client.on("ready", () => {
    redisReady = true;
    redisErrorLogged = false;
    logger.info({ backend: "redis" }, "Redis cache connected");
  });
  client.on("end", () => {
    redisReady = false;
  });
  client.on("error", (err) => {
    redisReady = false;
    if (!redisErrorLogged) {
      redisErrorLogged = true;
      logger.warn(
        { err: err.message },
        "Redis unavailable — falling back to in-memory TTL cache"
      );
    }
  });

  try {
    await client.connect();
    redisClient = client;
    redisReady = true;
    return client;
  } catch (err) {
    redisReady = false;
    if (!redisErrorLogged) {
      redisErrorLogged = true;
      logger.warn(
        { err: err.message },
        "Redis connection failed — using in-memory TTL fallback"
      );
    }
    try {
      client.disconnect();
    } catch {
      // ignore disconnect error
    }
    redisClient = null;
    return null;
  }
}

export function getRedisClient() {
  return redisReady && redisClient ? redisClient : null;
}

export function getCacheBackend() {
  return redisReady && redisClient ? "redis" : "memory";
}

export async function getCache(key) {
  if (redisReady && redisClient) {
    try {
      const raw = await redisClient.get(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  const entry = memoryStore.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    memoryStore.delete(key);
    return null;
  }
  return entry.value;
}

export async function setCache(key, value, ttlSeconds = 60) {
  const safeTtl = Math.max(1, Math.floor(Number(ttlSeconds) || 60));

  if (redisReady && redisClient) {
    try {
      await redisClient.set(key, JSON.stringify(value), "EX", safeTtl);
      return true;
    } catch {
      // fall through to memory cache
    }
  }

  pruneMemoryCache();
  memoryStore.set(key, {
    value,
    expiresAt: Date.now() + safeTtl * 1000,
  });
  return true;
}

export async function invalidatePrefix(prefix) {
  for (const key of Array.from(memoryStore.keys())) {
    if (key.startsWith(prefix)) {
      memoryStore.delete(key);
    }
  }

  if (redisReady && redisClient) {
    try {
      let cursor = "0";
      do {
        const [nextCursor, keys] = await redisClient.scan(
          cursor,
          "MATCH",
          `${prefix}*`,
          "COUNT",
          100
        );
        cursor = nextCursor;
        if (keys.length > 0) {
          await redisClient.del(...keys);
        }
      } while (cursor !== "0");
    } catch {
      // ignore redis invalidation failure
    }
  }
}

export async function closeRedis() {
  memoryStore.clear();
  redisReady = false;
  if (redisClient) {
    const client = redisClient;
    redisClient = null;
    try {
      await client.quit();
    } catch {
      try {
        client.disconnect();
      } catch {
        // ignore
      }
    }
  }
}
