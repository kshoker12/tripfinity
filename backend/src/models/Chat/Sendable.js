const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const sendableSchema = new Schema(
  {
    trip_id: { type: Schema.Types.ObjectId, ref: "Trip", required: true },
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    time: { type: String, required: true },
    text: { type: String, required: true },
    type: { type: String, required: true }, // e.g., 'text', 'poll'
    active: { type: Boolean, default: true },
    pinned: { type: Boolean, default: false },
  },
  { discriminatorKey: "kind", timestamps: true },
);

const Sendable = model("Sendable", sendableSchema);
module.exports = Sendable;
