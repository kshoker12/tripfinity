const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const messageReactionSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
  trip_id: { type: Schema.Types.ObjectId, ref: "Trip", required: true },
  reaction: { type: String, required: true },
  message_id: { type: Schema.Types.ObjectId, ref: "Message", required: true },
});

module.exports = model("MessageReaction", messageReactionSchema);
