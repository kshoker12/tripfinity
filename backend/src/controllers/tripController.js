module.exports = (io) => {
  const Trip = require("../models/Trip");

  async function getAllTrips(req, res) {
    try {
      const trips = await Trip.find();
      res.json(trips);
    } catch (err) {
      console.error("Error fetching trips:", err);
      res.status(500).json({ error: "Failed to fetch trips" });
    }
  }

  async function createTrip(req, res) {
    try {
      const {
        name,
        startDate,
        endDate,
        description,
        members = [],
        photo,
      } = req.body;
      const newTrip = new Trip({
        name,
        startDate,
        endDate,
        description,
        members,
        photo,
      });
      const saved = await newTrip.save();

      console.log(`📣 trip:created`, saved);
      res.status(201).json(saved);
    } catch (err) {
      console.error("Error creating trip:", err);
      res.status(500).json({ error: "Failed to create trip" });
    }
  }

  return { getAllTrips, createTrip };
};
