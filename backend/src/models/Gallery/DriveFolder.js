const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const driveFolderSchema = new Schema({
  folderID: { type: String, required: true }, // Google Drive folder UUID
  tripID: { type: Schema.Types.ObjectId, ref: "Trip", required: true },
});

module.exports = model("DriveFolder", driveFolderSchema);
