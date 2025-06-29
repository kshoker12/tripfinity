const express = require("express");

module.exports = (io) => {
  const router = express.Router();
  const controller = require("../controllers/itineraryController")(io);

  // List maps
  router.get("/", controller.getItineraryDays);

  return router;
};
