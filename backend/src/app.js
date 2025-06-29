// backend/src/app.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const userRoutesFactory = require("./routes/userRoutes");
const tripRoutesFactory = require("./routes/tripRoutes");
const budgetRoutesFactory = require("./routes/budgetRoutes");
const chatRoutesFactory = require("./routes/chatRoutes");
const documentRoutesFactory = require("./routes/documentRoutes");
const galleryRoutesFactory = require("./routes/galleryRoutes");
const itineraryRoutesFactory = require("./routes/itineraryRoutes");
const mapRoutesFactory = require("./routes/mapRoutes");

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
  app.use("/api/trips", tripRoutesFactory(io));
  app.use("/api/budgets", budgetRoutesFactory(io));
  app.use("/api/chats", chatRoutesFactory(io));
  app.use("/api/documents", documentRoutesFactory(io));
  app.use("/api/galleries", galleryRoutesFactory(io));
  app.use("/api/itineraries", itineraryRoutesFactory(io));
  app.use("/api/maps", mapRoutesFactory(io));

  return app;
}

module.exports = createApp;
