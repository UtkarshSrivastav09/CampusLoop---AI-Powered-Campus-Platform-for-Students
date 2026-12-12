import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

// Environment is loaded once in loadEnv.js (imported first by index.js) —
// do NOT call dotenv.config() again here (it only spams "injecting env (0)").

// Ensure public directory exists
const publicDir = path.join(process.cwd(), "public");
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
  console.log("Created /public directory for multer temp storage");
}

// Configure Cloudinary.
// Trim every value (a stray space/newline pasted into .env is enough to make
// Cloudinary reject the signature). Keep the cloud name exactly as-is —
// Cloudinary treats it case-sensitively.
const cloudName = process.env.CLOUD_NAME?.trim();
const cloudApiKey = process.env.CLOUD_API_KEY?.trim();
const cloudApiSecret = process.env.CLOUD_API_SECRET?.trim();

cloudinary.config({
  cloud_name: cloudName,
  api_key: cloudApiKey,
  api_secret: cloudApiSecret,
  secure: true,
});

// Fail loudly at startup instead of failing on the first image upload.
// Never log the secret itself — only its length and the key's last 4 digits.
if (!cloudName || !cloudApiKey || !cloudApiSecret) {
  console.error(
    "[CLOUDINARY] Missing credentials! Set CLOUD_NAME, CLOUD_API_KEY and " +
      "CLOUD_API_SECRET in backend/.env. Missing:",
    [
      !cloudName && "CLOUD_NAME",
      !cloudApiKey && "CLOUD_API_KEY",
      !cloudApiSecret && "CLOUD_API_SECRET",
    ].filter(Boolean).join(", ")
  );
} else {
  console.log(
    `[CLOUDINARY] Configured cloud="${cloudName}" api_key=***${cloudApiKey.slice(-4)} secret_len=${cloudApiSecret.length}`
  );
  // Non-blocking credential check so a wrong secret is obvious at startup,
  // not as a cryptic "Invalid Signature" on the first profile-image upload.
  cloudinary.api
    .ping()
    .then(() => console.log("[CLOUDINARY] ✅ Credentials verified (ping OK)"))
    .catch((err) => {
      const msg = err?.error?.message || err?.message || "unknown error";
      console.error(
        `[CLOUDINARY] ❌ Credential check failed: ${msg}\n` +
          "  -> CLOUD_NAME, CLOUD_API_KEY and CLOUD_API_SECRET in backend/.env do not belong together.\n" +
          "  -> Copy ALL THREE from the same page: Cloudinary Dashboard -> Settings -> API Keys\n" +
          "     (cloud name, API key and API secret shown together), update backend/.env, restart server."
      );
    });
}

/** Turn Cloudinary's cryptic auth errors into an actionable message. */
const cloudinaryErrorHint = (error) => {
  const msg = error?.message || "";
  if (/invalid signature|api_secret mismatch|cloud_name mismatch|invalid cloud_name/i.test(msg)) {
    return `${msg} — CLOUD_NAME, CLOUD_API_KEY and CLOUD_API_SECRET in backend/.env do not belong together. Copy ALL THREE from Cloudinary Dashboard -> Settings -> API Keys (shown together on the same page), update backend/.env, and restart the server.`;
  }
  return msg;
};

/**
 * Upload file to Cloudinary from file path
 * @param {string} filePath - Path to the file to upload
 * @returns {Promise<string>} - Returns secure_url of uploaded file
 * @throws {Error} - Throws error if upload fails
 */
const uploadOnCloudinary = async (filePath) => {
  try {
    console.log("[UPLOAD] Starting upload for:", filePath);
    
    if (!filePath) {
      throw new Error("File path is required");
    }

    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found at path: ${filePath}`);
    }

    console.log("[UPLOAD] File validated, uploading to Cloudinary...");
    
    const uploadResult = await cloudinary.uploader.upload(filePath, {
      resource_type: "auto",
    });

    console.log("[UPLOAD] Success! URL:", uploadResult.secure_url);

    // Delete temp file after successful upload
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log("[UPLOAD] Temp file deleted:", filePath);
    }

    return uploadResult.secure_url;
  } catch (error) {
    console.error("[UPLOAD] Cloudinary upload error:", cloudinaryErrorHint(error));
    // Delete temp file even on error
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log("[UPLOAD] Temp file deleted on error:", filePath);
      }
    } catch (deleteError) {
      console.error("[UPLOAD] Error deleting temp file:", deleteError.message);
    }
    error.message = cloudinaryErrorHint(error);
    throw error;
  }
};

export default uploadOnCloudinary;
export { cloudinary };