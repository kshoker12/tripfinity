const express = require("express");

module.exports = (io) => {
  const router = express.Router();
  const controller = require("../controllers/chatController")(io);

  // List maps
  router.get("/", controller.getMessages);

  return router;
};
