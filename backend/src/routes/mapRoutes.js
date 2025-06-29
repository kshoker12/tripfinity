const express = require("express");

module.exports = (io) => {
  const router = express.Router();
  const mapController = require("../controllers/mapController")(io);

  // List maps
  router.get("/", mapController.getTripRoutes);

  return router;
};
