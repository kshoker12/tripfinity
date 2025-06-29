const mongoose = require("mongoose");
const Sendable = require("./Sendable");

const pollSchema = new mongoose.Schema({
  votedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
});

const Poll = Sendable.discriminator("Poll", pollSchema);
module.exports = Poll;
