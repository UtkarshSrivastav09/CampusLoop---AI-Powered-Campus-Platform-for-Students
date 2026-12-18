// Verify every relative import reachable from src/main.jsx resolves to a
// real file — the same failure Vite reports as
// "Failed to resolve import ..." during dev/build.
// Run from frontend/:  node scripts/verify-imports.mjs
import { readFileSync, existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "src");
const entry = path.join(srcDir, "main.jsx");

const SCRIPT_EXTS = [".js", ".jsx", ".ts", ".tsx"];
const ALL_EXTS = [...SCRIPT_EXTS, ".css", ".json", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".mp4", ".gif", ".avif"];

function resolveSpecifier(fromFile, spec) {
  const base = path.resolve(path.dirname(fromFile), spec);
  const candidates = [base];
  for (const ext of ALL_EXTS) candidates.push(base + ext);
  for (const ext of SCRIPT_EXTS) candidates.push(path.join(base, "index" + ext));
  return candidates.find((c) => existsSync(c)) || null;
}

const importRe = /(?:from\s+|import\s+|import\s*\(\s*)["'](\.[^"']+)["']/g;
const visited = new Set();
const errors = [];
const queue = [entry];

while (queue.length) {
  const file = queue.pop();
  if (visited.has(file)) continue;
  visited.add(file);
  if (!SCRIPT_EXTS.includes(path.extname(file))) continue;
  let content;
  try {
    content = readFileSync(file, "utf8");
  } catch {
    errors.push(`${path.relative(root, file)}: cannot read file`);
    continue;
  }
  for (const match of content.matchAll(importRe)) {
    const spec = match[1];
    const resolved = resolveSpecifier(file, spec);
    if (!resolved) {
      errors.push(`${path.relative(root, file)} -> "${spec}"`);
    } else if (SCRIPT_EXTS.includes(path.extname(resolved))) {
      queue.push(resolved);
    }
  }
}

console.log(`Visited ${visited.size} reachable modules from src/main.jsx`);
if (errors.length) {
  console.log(`\nUNRESOLVED IMPORTS (${errors.length}):`);
  for (const e of errors) console.log("  " + e);
  process.exit(1);
}
console.log("ALL REACHABLE IMPORTS RESOLVE OK");
