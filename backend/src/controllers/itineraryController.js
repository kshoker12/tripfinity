module.exports = (io) => {
  const ItineraryDay = require("../models/Itinerary/ItineraryDay");
  const Activity = require("../models/Itinerary/Activity");

  return {
    async getItineraryDays(req, res) {
      try {
        const days = await ItineraryDay.find();
        res.json(days);
      } catch (err) {
        res.status(500).json({ error: "Failed to fetch itinerary days" });
      }
    },
  };
};
