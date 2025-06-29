const express = require("express");

module.exports = (io) => {
  const router = express.Router();
  const tripController = require("../controllers/tripController")(io);

  // List users
  router.get("/", tripController.getAllTrips);

  // Create a new user
  router.post("/", tripController.createTrip);

  return router;
};
