const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const tripPlaceTagSchema = new Schema({
  trip_id: { type: Schema.Types.ObjectId, ref: "Trip", required: true },
  name: { type: String, required: true },
  color: { type: String, required: true }, // e.g. hex code or tailwind class
  iconId: { type: String, default: null },
});

module.exports = model("TripPlaceTag", tripPlaceTagSchema);
