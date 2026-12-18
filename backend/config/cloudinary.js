import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const configDir = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(configDir, "..");

// Ensure public and public/uploads directories exist
const publicDir = path.join(backendDir, "public");
const uploadsDir = path.join(publicDir, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const cloudName = process.env.CLOUD_NAME?.trim();
const cloudApiKey = process.env.CLOUD_API_KEY?.trim();
const cloudApiSecret = process.env.CLOUD_API_SECRET?.trim();
const isCloudinaryConfigured = Boolean(cloudName && cloudApiKey && cloudApiSecret);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: cloudApiKey,
    api_secret: cloudApiSecret,
    secure: true,
  });

  console.log(
    `[CLOUDINARY] Configured cloud="${cloudName}" api_key=***${cloudApiKey.slice(-4)} secret_len=${cloudApiSecret.length}`
  );
  cloudinary.api
    .ping()
    .then(() => console.log("[CLOUDINARY] ✅ Credentials verified (ping OK)"))
    .catch((err) => {
      const msg = err?.error?.message || err?.message || "unknown error";
      console.error(
        `[CLOUDINARY] ❌ Credential check failed: ${msg}\n` +
          "  -> Check CLOUD_NAME, CLOUD_API_KEY and CLOUD_API_SECRET in backend/.env."
      );
    });
} else {
  console.warn(
    "[CLOUDINARY] Missing credentials — falling back to local /uploads storage."
  );
}

const getBackendBaseUrl = () =>
  (
    process.env.BACKEND_URL ||
    `http://localhost:${process.env.PORT || 4000}`
  ).replace(/\/$/, "");

const saveToLocalUploads = (filePath) => {
  const filename = path.basename(filePath);
  const destPath = path.join(uploadsDir, filename);
  try {
    fs.renameSync(filePath, destPath);
  } catch {
    fs.copyFileSync(filePath, destPath);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  return `${getBackendBaseUrl()}/uploads/${filename}`;
};

const cloudinaryErrorHint = (error) => {
  const msg = error?.message || "";
  if (error?.http_code === 403 || /missing permissions|forbidden/i.test(msg)) {
    return "Cloudinary API key lacks 'create' (upload) permission (403). Generate an Admin/Full-access API key in Cloudinary Settings -> Access Keys.";
  }
  if (/invalid signature|api_secret mismatch|cloud_name mismatch|invalid cloud_name/i.test(msg)) {
    return `${msg} — CLOUD_NAME, CLOUD_API_KEY and CLOUD_API_SECRET in backend/.env do not belong together.`;
  }
  return msg;
};

/**
 * Upload file to Cloudinary from file path, falling back to local /uploads
 * storage if Cloudinary is unconfigured or rejects uploads (e.g. 403 key permissions).
 */
const uploadOnCloudinary = async (filePath) => {
  if (!filePath) {
    throw new Error("File path is required");
  }
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found at path: ${filePath}`);
  }

  if (!isCloudinaryConfigured) {
    const localUrl = saveToLocalUploads(filePath);
    console.log("[UPLOAD] Saved locally (Cloudinary unconfigured):", localUrl);
    return localUrl;
  }

  try {
    console.log("[UPLOAD] Uploading to Cloudinary:", filePath);
    const uploadResult = await cloudinary.uploader.upload(filePath, {
      resource_type: "auto",
    });

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    console.log("[UPLOAD] Success! URL:", uploadResult.secure_url);
    return uploadResult.secure_url;
  } catch (error) {
    console.warn("[UPLOAD] Cloudinary failed:", cloudinaryErrorHint(error));
    // Fall back to local /uploads so chat, profile, and item images keep working
    const localUrl = saveToLocalUploads(filePath);
    console.log("[UPLOAD] Saved locally as fallback:", localUrl);
    return localUrl;
  }
};

export default uploadOnCloudinary;
export { cloudinary };
