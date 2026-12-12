import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Load backend/.env explicitly (based on this file's location), so the
// server works no matter which folder you run it from — previously
// `import 'dotenv/config'` only looked in the current working directory
// and printed "injecting env (0)" when run from the project root.
// This must be the FIRST import in index.js so env vars exist before
// other modules (e.g. Cloudinary config) read them at import time.
const backendDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(backendDir, ".env"), quiet: true });
