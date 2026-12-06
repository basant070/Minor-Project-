/** Purpose: Connect the backend to MongoDB, reusing the connection between requests. */
const mongoose = require("mongoose");

const cached =
  global._mongoose || (global._mongoose = { conn: null, promise: null });

const connectDatabase = async () => {
  if (!process.env.MONGODB_URI) {
    if (process.env.VERCEL) throw new Error("MONGODB_URI is not set");
    console.warn(
      "MONGODB_URI is not set; starting without a database connection.",
    );
    return null;
  }

  if (cached.conn) return cached.conn;

  cached.promise ??= mongoose.connect(process.env.MONGODB_URI, {
    bufferCommands: false,
    serverSelectionTimeoutMS: 8000,
  });

  try {
    cached.conn = await cached.promise;
    console.log("MongoDB connected");
  } catch (err) {
    cached.promise = null;
    throw err;
  }
  return cached.conn;
};

module.exports = connectDatabase;
