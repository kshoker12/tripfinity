module.exports = (io) => {
  const TripDocument = require("../models/DocumentDrawer/TripDocument");
  const PersonalDocument = require("../models/DocumentDrawer/PersonalDocument");

  return {
    async getTripDocuments(req, res) {
      try {
        const docs = await TripDocument.find();
        res.json(docs);
      } catch (err) {
        res.status(500).json({ error: "Failed to fetch trip documents" });
      }
    },
  };
};
