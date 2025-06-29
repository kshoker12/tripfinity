module.exports = (io) => {
  const GalleryImageMeta = require("../models/Gallery/GalleryImage");

  return {
    async getGalleryImages(req, res) {
      try {
        const images = await GalleryImageMeta.find();
        res.json(images);
      } catch (err) {
        res.status(500).json({ error: "Failed to fetch gallery images" });
      }
    },
  };
};
