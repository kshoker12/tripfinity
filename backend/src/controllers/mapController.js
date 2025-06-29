module.exports = (io) => {
  const TripRoute = require("../models/Map/TripRoute");
  const TripPlaceTag = require("../models/Map/TripPlaceTag");

  return {
    async getTripRoutes(req, res) {
      try {
        const routes = await TripRoute.find();
        res.json(routes);
      } catch (err) {
        res.status(500).json({ error: "Failed to fetch routes" });
      }
    },
  };
};
