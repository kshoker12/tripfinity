const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const itineraryDaySchema = new Schema({
  trip_id: { type: Schema.Types.ObjectId, ref: "Trip", required: true },
  date: { type: String, required: true }, // ISO date string
  activities: [{ type: Schema.Types.ObjectId, ref: "Activity" }],
});

module.exports = model("ItineraryDay", itineraryDaySchema);
