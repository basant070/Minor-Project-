/** Purpose: Configure shared request handling and connect each API route group. */
const cors = require("cors");
const express = require("express");
const connectDatabase = require("./config/database");
const authRoutes = require("./routes/authRoutes");
const instituteAdminRoutes = require("./routes/instituteAdminRoutes");
const superAdminRoutes = require("./routes/superAdminRoutes");
const tenantRoutes = require("./routes/tenantRoutes");
const testRoutes = require("./routes/testRoutes");
const { errorHandler, notFound } = require("./middleware/error.middleware");

const app = express();
const allowedClientOrigins = new Set([
  process.env.CLIENT_URL || "http://localhost:5173",
]);

if (process.env.NODE_ENV !== "production") {
  allowedClientOrigins.add("http://localhost:5173");
  allowedClientOrigins.add("http://127.0.0.1:5173");
}

// Allow the configured frontend and local development origins to call the API.
app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, !origin || allowedClientOrigins.has(origin));
    },
  }),
);
app.use(express.json({ limit: "10kb" }));

// Make sure the database is connected before any route runs.
app.use(async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    console.error("Database connection failed:", error.message);
    res.status(500).json({ message: "Database connection failed." });
  }
});

// Group API addresses by the kind of account or information they serve.
app.use("/api/auth", authRoutes);
app.use("/api/institute-admin", instituteAdminRoutes);
app.use("/api/super-admin", superAdminRoutes);
app.use("/api/tenants", tenantRoutes);
app.use("/api/test", testRoutes);

// Keep unknown routes and unexpected errors on the same response path.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
