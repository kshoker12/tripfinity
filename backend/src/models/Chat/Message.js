const mongoose = require("mongoose");
const Sendable = require("./Sendable");

const messageSchema = new mongoose.Schema({
  // additional fields if needed, but already covered by Sendable
});

const Message = Sendable.discriminator("Message", messageSchema);
module.exports = Message;
