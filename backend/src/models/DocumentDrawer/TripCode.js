const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const tripCodeSchema = new Schema({
  trip: { type: Schema.Types.ObjectId, ref: "Trip", required: true },
  name: { type: String, required: true },
  value: { type: String, required: true },
});

module.exports = model("TripCode", tripCodeSchema);
