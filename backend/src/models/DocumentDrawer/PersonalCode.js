const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const personalCodeSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  trip: { type: Schema.Types.ObjectId, ref: "Trip", required: true },
  name: { type: String, required: true },
  value: { type: String, required: true },
});

module.exports = model("PersonalCode", personalCodeSchema);
