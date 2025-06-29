const mongoose = require("mongoose");
const { Schema, model } = mongoose;

const googleAccountSchema = new Schema({
  userID: { type: Schema.Types.ObjectId, ref: "User", required: true },
  access_token: { type: String, required: true },
  refresh_token: { type: String, required: true },
});

module.exports = model("GoogleAccount", googleAccountSchema);
