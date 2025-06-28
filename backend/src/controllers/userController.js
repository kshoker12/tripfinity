// src/controllers/userController.js
module.exports = (io) => {
  const User = require("../models/User");

  // GET /api/users
  async function getAllUsers(req, res) {
    try {
      const users = await User.find().select(
        "id firstname lastname email trips createdAt updatedAt",
      );
      res.json(users);
    } catch (err) {
      console.error("Error fetching users:", err);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  }

  // POST /api/users
  async function createUser(req, res) {
    try {
      const { firstname, lastname, email, password, trips = [] } = req.body;
      const newUser = new User({ firstname, lastname, email, password, trips });
      const saved = await newUser.save();
      const userObj = saved.toJSON();

      // Broadcast into the room for each trip this user belongs to:
      for (const tripId of trips) {
        console.log(`📣 emitting user:added to room ${tripId}`, userObj);
        io.to(tripId).emit("user:added", userObj);
      }

      res.status(201).json(userObj);
    } catch (err) {
      console.error("Error creating user:", err);
      res.status(500).json({ error: "Failed to create user" });
    }
  }

  return { getAllUsers, createUser };
};
