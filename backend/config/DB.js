import mongoose from "mongoose";

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const friendlyMessage = (error) => {
  const code = error?.code || "";
  const msg = error?.message || "";
  if (code === "ETIMEOUT" || code === "ENOTFOUND" || msg.includes("querySrv")) {
    return (
      "Cannot reach MongoDB Atlas (DNS lookup timed out). This is a network/DNS " +
      "problem, not a code error — check your internet connection, wait a moment " +
      "and retry, or set your DNS to 8.8.8.8 / 1.1.1.1. Also confirm the Atlas " +
      "cluster is not paused (cloud.mongodb.com → your cluster → Resume)."
    );
  }
  if (msg.includes("bad auth") || msg.includes("Authentication failed")) {
    return "MongoDB authentication failed — check the username/password in MONGODB_URI (backend/.env).";
  }
  if (msg.includes("ECONNREFUSED") || msg.includes("connection")) {
    return "Could not connect to MongoDB — check MONGODB_URI and that Atlas Network Access allows your IP (0.0.0.0/0 for dev).";
  }
  return msg;
};

const connectDb = async () => {
  // Canonical name is MONGODB_URI; MONGOSE_URL kept as a legacy fallback.
  const uri = process.env.MONGODB_URI || process.env.MONGOSE_URL;

  if (!uri) {
    console.error(
      "❌ MONGODB_URI is not set. backend/.env was not loaded — " +
        "run the server with `npm run dev` from the backend folder."
    );
    return;
  }

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
      console.log("✅ DB connected successfully");
      return;
    } catch (error) {
      console.error(
        `❌ DB connection attempt ${attempt}/${MAX_RETRIES} failed:`,
        friendlyMessage(error)
      );
      if (attempt < MAX_RETRIES) {
        console.log(`   Retrying in ${RETRY_DELAY_MS / 1000}s…`);
        await sleep(RETRY_DELAY_MS);
      }
    }
  }
  console.error(
    "❌ Giving up after retries. Server is still running, but DB-backed " +
      "APIs will fail until MongoDB is reachable — fix the network/DNS issue above and restart."
  );
};

export default connectDb;
