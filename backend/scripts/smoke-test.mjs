// Smoke tests for the P0 fixes. No DB / network needed.
// Run: node scripts/smoke-test.mjs
import { createRequire } from "module";
const require = createRequire(import.meta.url);

let failures = 0;
const check = (name, cond) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}`);
  if (!cond) failures += 1;
};

// --- New dependencies load ---
check("helmet loads", typeof require("helmet") === "function");
check("express-rate-limit loads", typeof require("express-rate-limit").rateLimit === "function");
check("firebase-admin loads", Boolean(require("firebase-admin/app").initializeApp));
check("zod loads", Boolean(require("zod").z));

// --- Schemas ---
const s = await import("../validations/schemas.js");
check("item schema accepts valid form data",
  s.createItemSchema.safeParse({ title: "x", description: "y", category: "books", type: "lost", location: "lib", date: "2026-01-01" }).success);
const claimEmpty = s.claimRequestSchema.safeParse({ identifyingDetails: " blue cover ", lostDate: "" });
check("claim schema tolerates empty lostDate", claimEmpty.success && claimEmpty.data.lostDate === undefined);
const notes = s.generateNotesSchema.safeParse({ topic: "OS" });
check("notes schema defaults booleans", notes.success && notes.data.revisionMode === false && notes.data.includeDiagram === false);
const notesForm = s.generateNotesSchema.safeParse({ topic: "DBMS", revisionMode: true, includeDiagram: false, includeChart: true });
check("notes schema accepts boolean flags", notesForm.success && notesForm.data.revisionMode === true && notesForm.data.includeChart === true);
const mp = s.createMarketplaceItemSchema.safeParse({ title: "Book", description: "d", price: "250", category: "books" });
check("marketplace schema coerces price string", mp.success && mp.data.price === 250);
check("login schema rejects bad email", !s.loginSchema.safeParse({ email: "nope", password: "x" }).success);
check("login schema rejects empty password", !s.loginSchema.safeParse({ email: "a@b.com", password: "" }).success);
check("google schema requires idToken", !s.googleAuthSchema.safeParse({ email: "a@b.com" }).success);

// --- Validate middleware ---
const { validate } = await import("../middlewares/validate.js");
{
  let status = null; let body = null; let nextCalled = false;
  const res = { status(c) { status = c; return this; }, json(b) { body = b; return this; } };
  validate(s.loginSchema)({ body: { email: "bad", password: "" } }, res, () => { nextCalled = true; });
  check("validate middleware rejects invalid body with 400", status === 400 && !nextCalled && Array.isArray(body.errors));
  const req2 = { body: { email: "A@B.COM", password: "secret" } };
  validate(s.loginSchema)(req2, res, () => { nextCalled = true; });
  check("validate middleware normalizes email + calls next", req2.body.email === "a@b.com" && nextCalled);
}

// --- Pagination ---
const { parsePagination, paginatedMeta } = await import("../utils/pagination.js");
check("pagination defaults", JSON.stringify(parsePagination({})) === JSON.stringify({ page: 1, limit: 50, skip: 0 }));
check("pagination caps limit at 100", parsePagination({ page: "3", limit: "9999" }).limit === 100);
check("pagination computes skip", parsePagination({ page: "3", limit: "12" }).skip === 24);
check("paginatedMeta pages", paginatedMeta(95, 1, 12).pages === 8);

// --- Firebase admin fails closed without config ---
const fb = await import("../config/firebaseAdmin.js");
check("firebase admin reports unconfigured without env", fb.isFirebaseAdminConfigured() === false);
try {
  await fb.verifyFirebaseIdToken("x".repeat(20));
  check("verifyFirebaseIdToken rejects when unconfigured", false);
} catch (e) {
  check("verifyFirebaseIdToken rejects when unconfigured", e.status === 503);
}

// --- Multer variants exist ---
const { upload, uploadPdf } = await import("../middlewares/multer.js");
check("multer image + pdf uploads exported", Boolean(upload) && Boolean(uploadPdf));

// --- Route modules import cleanly (syntax + deps) ---
await import("../routes/userRoutes.js");
await import("../routes/itemRoutes.js");
await import("../routes/MarketRoues.js");
await import("../routes/generateRoute.js");
await import("../routes/interviewRoute.js");
await import("../socket.js");
check("all route/socket modules import cleanly", true);

console.log(failures === 0 ? "\nALL SMOKE TESTS PASSED" : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
