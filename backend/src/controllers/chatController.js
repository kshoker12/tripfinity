module.exports = (io) => {
  const Message = require("../models/Chat/Message");
  const Poll = require("../models/Chat/Poll");

  return {
    async getMessages(req, res) {
      try {
        const messages = await Message.find();
        res.json(messages);
      } catch (err) {
        res.status(500).json({ error: "Failed to fetch messages" });
      }
    },
  };
};
