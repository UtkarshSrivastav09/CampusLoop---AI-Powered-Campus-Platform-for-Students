import multer from "multer";
import path from "path";
import crypto from "crypto";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./public");
  },
  // Random server-side filename: never trust the client's original name
  // (prevents collisions, overwriting other users' files, path tricks).
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const safeExt = /^[a-z0-9.]{1,10}$/.test(ext) ? ext : "";
    cb(null, `${Date.now()}-${crypto.randomUUID()}${safeExt}`);
  },
});

const makeFilter = (allowedMimes, message) => (req, file, cb) => {
  if (allowedMimes.includes(file.mimetype)) return cb(null, true);
  const err = new Error(message);
  err.status = 400;
  return cb(err);
};

export const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];

// Images for profile / lost-and-found / marketplace (max 5 MB each).
export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter: makeFilter(IMAGE_MIME_TYPES, "Only image files are allowed"),
});

// Resume PDFs for the AI interview flow (max 10 MB, PDF only).
export const uploadPdf = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: makeFilter(["application/pdf"], "Only PDF files are allowed"),
});
