const mongoose = require("mongoose");
const { Schema, model, Types } = mongoose;

const tripSchema = new Schema({
  name: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  description: { type: String, required: true },
  members: [{ type: Types.ObjectId, ref: "User" }],
  photo: { type: String },
});

module.exports = model("Trip", tripSchema);
