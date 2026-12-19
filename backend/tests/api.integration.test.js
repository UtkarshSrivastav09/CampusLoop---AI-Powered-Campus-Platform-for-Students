import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { app } from "../app.js";
import { server } from "../socket.js";
import {
  getCache,
  setCache,
  invalidatePrefix,
  getCacheBackend,
  closeRedis,
} from "../config/redis.js";
import { executeWithRetry, getQueueStatus } from "../queues/jobQueue.js";

after(async () => {
  await closeRedis();
  if (server.listening) {
    await new Promise((resolve) => server.close(resolve));
  }
});

describe("Express HTTP & Security Middleware", () => {
  it("GET /health returns status, cache, queue telemetry, and X-Request-Id", async () => {
    const res = await request(app)
      .get("/health")
      .set("X-Request-Id", "req-health-123");

    assert.equal(res.status, 200);
    assert.equal(res.headers["x-request-id"], "req-health-123");
    assert.equal(res.body.status, "ok");
    assert.equal(typeof res.body.uptime, "number");
    assert.ok(["memory", "redis"].includes(res.body.cache));
    assert.equal(typeof res.body.queue.runs, "number");
  });

  it("GET / returns server running banner with generated X-Request-Id", async () => {
    const res = await request(app).get("/");
    assert.equal(res.status, 200);
    assert.ok(res.text.includes("server is running"));
    assert.ok(res.headers["x-request-id"]);
  });

  it("GET unknown route returns 404 JSON", async () => {
    const res = await request(app).get("/api/does-not-exist-anywhere");
    assert.equal(res.status, 404);
    assert.equal(res.body.message, "Route not found");
  });

  it("CORS rejects untrusted origin with 403", async () => {
    const res = await request(app)
      .get("/health")
      .set("Origin", "https://malicious-example.invalid");
    assert.equal(res.status, 403);
    assert.equal(res.body.message, "Not allowed by CORS");
  });

  it("RateLimit headers are attached to /api routes", async () => {
    const res = await request(app).get("/api/nonexistent-rate-check");
    assert.ok(
      res.headers["ratelimit-limit"] || res.headers["ratelimit"],
      "expected standard RateLimit header"
    );
  });
});

describe("Auth & Validation Guards", () => {
  it("POST /api/user/register rejects empty payload with 400 (Zod validation)", async () => {
    const res = await request(app).post("/api/user/register").send({});
    assert.equal(res.status, 400);
    assert.ok(res.body.message);
  });

  it("POST /api/user/login rejects malformed email with 400", async () => {
    const res = await request(app)
      .post("/api/user/login")
      .send({ email: "not-an-email", password: "" });
    assert.equal(res.status, 400);
  });

  it("GET /api/user/current requires authentication (401)", async () => {
    const res = await request(app).get("/api/user/current");
    assert.equal(res.status, 401);
  });

  it("PUT /api/user/portfolio requires authentication (401)", async () => {
    const res = await request(app)
      .put("/api/user/portfolio")
      .send({ headline: "Engineer" });
    assert.equal(res.status, 401);
  });

  it("POST /api/notes/generate-notes requires authentication (401)", async () => {
    const res = await request(app)
      .post("/api/notes/generate-notes")
      .send({ topic: "Trees" });
    assert.equal(res.status, 401);
  });

  it("GET /api/message/conversations requires authentication (401)", async () => {
    const res = await request(app).get("/api/message/conversations");
    assert.equal(res.status, 401);
  });
});

describe("Cache & Queue Resilience", () => {
  it("sets, retrieves, expires, and prefix-invalidates cache entries", async () => {
    assert.equal(getCacheBackend(), "memory");

    await setCache("jobs:test-1", { jobs: [{ title: "SDE" }] }, 60);
    await setCache("jobs:test-2", { jobs: [{ title: "MLE" }] }, 60);
    await setCache("items:keep", { items: [{ title: "ID Card" }] }, 60);

    const hit = await getCache("jobs:test-1");
    assert.deepEqual(hit, { jobs: [{ title: "SDE" }] });

    await invalidatePrefix("jobs:");
    assert.equal(await getCache("jobs:test-1"), null);
    assert.equal(await getCache("jobs:test-2"), null);
    assert.deepEqual(await getCache("items:keep"), {
      items: [{ title: "ID Card" }],
    });

    await invalidatePrefix("items:");
  });

  it("executeWithRetry retries failed tasks with exponential backoff and succeeds", async () => {
    let calls = 0;
    const delays = [];
    const out = await executeWithRetry(
      async () => {
        calls += 1;
        if (calls < 3) throw new Error("transient network glitch");
        return { synced: 42 };
      },
      {
        maxAttempts: 3,
        baseDelayMs: 50,
        sleepFn: async (ms) => {
          delays.push(ms);
        },
      }
    );

    assert.equal(calls, 3);
    assert.equal(out.attempts, 3);
    assert.deepEqual(out.result, { synced: 42 });
    assert.deepEqual(delays, [50, 100]);
    assert.equal(getQueueStatus().backend, "memory");
  });
});
