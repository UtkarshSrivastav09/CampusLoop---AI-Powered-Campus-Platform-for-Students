import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

/**
 * Firebase Admin setup used ONLY to verify Google ID tokens server-side.
 * The backend must never trust a plain email sent by the client.
 *
 * Configure ONE of:
 *  - FIREBASE_SERVICE_ACCOUNT_JSON  (whole service-account JSON as a string)
 *  - FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY
 *    (copy from Firebase Console -> Project settings -> Service accounts)
 * If neither is set, Google login fails closed with 503 instead of
 * accepting unverified emails.
 */
let authInstance = null;
let initError = null;

const getServiceAccount = () => {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  }
  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return {
      project_id: process.env.FIREBASE_PROJECT_ID,
      client_email: process.env.FIREBASE_CLIENT_EMAIL,
      // Env vars often store literal "\n" instead of real newlines.
      private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    };
  }
  return null;
};

try {
  const serviceAccount = getServiceAccount();
  if (serviceAccount) {
    if (!getApps().length) {
      initializeApp({ credential: cert(serviceAccount) });
    }
    authInstance = getAuth();
  } else {
    initError = new Error(
      "Firebase Admin is not configured (set FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_PROJECT_ID/FIREBASE_CLIENT_EMAIL/FIREBASE_PRIVATE_KEY)"
    );
  }
} catch (error) {
  initError = error;
}

export const isFirebaseAdminConfigured = () => Boolean(authInstance);

export const verifyFirebaseIdToken = async (idToken) => {
  if (!authInstance) {
    const err = new Error(
      initError?.message || "Google login is not configured on the server"
    );
    err.status = 503;
    throw err;
  }
  if (!idToken || typeof idToken !== "string") {
    const err = new Error("Firebase ID token is required");
    err.status = 401;
    throw err;
  }
  try {
    const decoded = await authInstance.verifyIdToken(idToken);
    if (!decoded.email || decoded.email_verified === false) {
      const err = new Error("Verified Google email is required");
      err.status = 401;
      throw err;
    }
    return decoded;
  } catch (error) {
    if (error.status) throw error;
    const err = new Error("Invalid Google sign-in token");
    err.status = 401;
    err.cause = error;
    throw err;
  }
};
