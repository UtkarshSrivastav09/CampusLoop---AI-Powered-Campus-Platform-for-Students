import { z } from "zod";

// Shared request schemas. Multipart forms send everything as strings,
// so numeric fields use z.coerce.
const email = z
  .string("Email is required")
  .trim()
  .toLowerCase()
  .email("Invalid email address");

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  email,
  phone: z.string().trim().min(1, "Phone is required").max(30),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required").max(128),
});

export const googleAuthSchema = z.object({
  // The ONLY trusted credential; plain name/email from the body are ignored
  // by the controller in favour of the verified token claims.
  idToken: z.string().min(10, "Google sign-in token is required"),
  phone: z.string().trim().max(30).optional().default(""),
});

export const themeSchema = z.object({
  theme: z.enum(["light", "dark"]),
});

export const generateNotesSchema = z.object({
  topic: z.string().trim().min(1, "Topic is required").max(300),
  classLevel: z.string().trim().max(80).optional().default(""),
  examType: z.string().trim().max(80).optional().default(""),
  revisionMode: z.string().trim().max(80).optional().default(""),
  includeDiagram: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .optional()
    .transform((v) => v === true || v === "true")
    .default(false),
  includeChart: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .optional()
    .transform((v) => v === true || v === "true")
    .default(false),
});

const ITEM_CATEGORIES = [
  "electronics", "books", "clothing", "accessories", "documents", "keys",
  "wallet", "bag", "id_cards", "mobile", "laptop", "pets", "jewelry",
  "vehicles", "other",
];

export const createItemSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(1000),
  category: z.enum(ITEM_CATEGORIES),
  type: z.enum(["lost", "found"]),
  location: z.string().trim().min(1).max(200),
  date: z.coerce.date(),
});

export const MARKETPLACE_CATEGORIES = [
  "books", "electronics", "accessories", "clothing", "stationery",
  "furniture", "other",
];

export const createMarketplaceItemSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(2000),
  price: z.coerce.number().positive("Price must be greater than 0"),
  category: z.enum(MARKETPLACE_CATEGORIES),
  condition: z.enum(["new", "like_new", "good", "fair"]).optional().default("good"),
  location: z.string().trim().max(200).optional().default(""),
});

export const claimRequestSchema = z.object({
  identifyingDetails: z.string().trim().min(1, "Identifying details are required").max(1000),
  lostLocation: z.string().trim().max(200).optional().default(""),
  // FormData sends "" when the date input is left empty.
  lostDate: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.date().optional()),
});

export const claimScoreSchema = z.object({
  score: z.coerce.number().min(0).max(100),
  rejectReason: z.string().trim().max(500).optional().default(""),
});
