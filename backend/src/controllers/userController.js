// src/controllers/userController.js
module.exports = (io) => {
  const User = require("../models/User");

  // GET /api/users
  async function getAllUsers(req, res) {
    try {
      const users = await User.find().select("-password");
      res.json(users);
    } catch (err) {
      console.error("Error fetching users:", err);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  }

  // POST /api/users
  async function createUser(req, res) {
    try {
      const {
        username,
        firstName,
        lastName,
        email,
        password,
        photo,
        trips = [],
        friends = [],
      } = req.body;

      const newUser = new User({
        username,
        firstName,
        lastName,
        email,
        password,
        photo,
        trips,
        friends,
      });

      const saved = await newUser.save();
      const userObj = saved.toJSON();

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
