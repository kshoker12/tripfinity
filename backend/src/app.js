// backend/src/app.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const userRoutesFactory = require("./routes/userRoutes");

function createApp(io) {
  const app = express();

  // 🛡️ Enable CORS for your frontend origin (or '*' for everything)
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || "http://localhost:5173",
      credentials: true,
    }),
  );

  app.use(express.json());

  // health-check
  app.get("/health", (req, res) => {
    const ready = mongoose.connection.readyState === 1;
    res.json({ status: ready ? "ok" : "error" });
  });

  // your API
  app.use("/api/users", userRoutesFactory(io));

  return app;
}

module.exports = createApp;
