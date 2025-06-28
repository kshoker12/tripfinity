const express = require("express");

module.exports = (io) => {
  const router = express.Router();
  const userController = require("../controllers/userController")(io);

  // List users
  router.get("/", userController.getAllUsers);

  // Create a new user
  router.post("/", userController.createUser);

  return router;
};
