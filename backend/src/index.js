// backend/src/index.js
require("dotenv").config();
const http = require("http");
const socketIo = require("socket.io");
const mongoose = require("mongoose");
const connectDB = require("./db");
const createApp = require("./app");

async function bootstrap() {
  try {
    // 1) Connect to MongoDB
    await connectDB();
    console.log("✅ DB connected");

    // 2) Create HTTP+Socket server
    const server = http.createServer();
    const io = socketIo(server, {
      cors: {
        origin: process.env.CORS_ORIGIN || "http://localhost:5173",
        methods: ["GET", "POST"],
      },
    });

    // 3) Build Express app with Socket.IO
    const app = createApp(io);
    server.on("request", app);

    // 4) Optionally handle socket events
    io.on("connection", (socket) => {
      console.log(`⚡️ Socket connected: ${socket.id}`);

      // Join a trip room
      socket.on("joinTrip", (tripId) => {
        socket.join(tripId);
        console.log(`🛖 Socket ${socket.id} joined trip room ${tripId}`);
      });

      // Leave a trip room
      socket.on("leaveTrip", (tripId) => {
        socket.leave(tripId);
        console.log(`🚪 Socket ${socket.id} left trip room ${tripId}`);
      });

      socket.on("disconnect", () => {
        console.log(`🔌 Socket disconnected: ${socket.id}`);
      });
    });

    // 5) Listen
    const PORT = process.env.PORT || 4000;
    server.listen(PORT, () =>
      console.log(`🚀 Server listening on http://localhost:${PORT}`),
    );
  } catch (err) {
    console.error("Fatal startup error:", err);
    process.exit(1);
  }
}

// Only run bootstrap when this file is executed directly
if (require.main === module) {
  bootstrap();
}
