const express = require("express");

module.exports = (io) => {
  const router = express.Router();
  const controller = require("../controllers/galleryController")(io);

  // List maps
  router.get("/", controller.getGalleryImages);

  return router;
};
