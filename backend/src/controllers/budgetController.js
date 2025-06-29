module.exports = (io) => {
  const Transaction = require("../models/Budget/Transaction");
  const GroupPurchase = require("../models/Budget/GroupPurchase");
  const CalculatedPaymentOwed = require("../models/Budget/CalculatePaymentOwned");

  async function getAllTransactions(req, res) {
    try {
      const data = await Transaction.find().populate(
        "sender_id receiver_id trip_id",
      );
      res.json(data);
    } catch (err) {
      console.error("Error fetching transactions:", err);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  }

  return {
    getAllTransactions,
  };
};
