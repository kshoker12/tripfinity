const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const galleryImageMetaSchema = new Schema({
  driveFileID: { type: String, required: true }, // ID from Google Drive
  tripID: { type: Schema.Types.ObjectId, ref: "Trip", required: true },
  uploaderID: { type: Schema.Types.ObjectId, ref: "User", required: true },
  fileName: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
  visibility: {
    type: String,
    enum: ["public", "private", "unlisted"],
    default: "public",
  },
});

module.exports = model("GalleryImageMeta", galleryImageMetaSchema);
