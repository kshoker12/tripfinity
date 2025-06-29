const express = require("express");
const User = require("../models/User");

module.exports = (io) => {
  const router = express.Router();
  const userController = require("../controllers/userController")(io);

  // List users
  router.get("/", userController.getAllUsers);

  // // Create a new user
  // router.post("/", userController.createUser);
  io.on("connection", (socket) => {
    socket.on('user:create', async (data) => {
      try {
        const newUser = new User(data);
        const saved = await newUser.save();
        console.log('📦 User created via socket:', saved);
  
        // Broadcast to others (if needed)
        for (const tripId of saved.trips) {
          socket.to(tripId).emit('user:added', saved);
        }
  
        // Send confirmation back to this client
        socket.emit('user:create:success', saved);
      } catch (err) {
        console.error('❌ Error creating user via socket:', err);
        socket.emit('user:create:error', { error: 'Could not create user' });
      }
    });
  })
  return router;
};
