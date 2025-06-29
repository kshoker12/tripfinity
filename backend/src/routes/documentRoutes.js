const express = require("express");

module.exports = (io) => {
  const router = express.Router();
  const controller = require("../controllers/documentController")(io);

  // List maps
  router.get("/", controller.getTripDocuments);

  return router;
};
