const express = require("express");

module.exports = (io) => {
  const router = express.Router();
  const controller = require("../controllers/budgetController")(io);

  // List maps
  router.get("/", controller.getAllTransactions);

  return router;
};
