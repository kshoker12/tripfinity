const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const pollOptionSchema = new Schema({
  poll_id: { type: Schema.Types.ObjectId, ref: "Poll", required: true },
  trip_id: { type: Schema.Types.ObjectId, ref: "Trip", required: true },
  name: { type: String, required: true },
  votes: { type: Number, default: 0 },
});

module.exports = model("PollOption", pollOptionSchema);
