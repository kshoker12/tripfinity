const mongoose = require("mongoose");
const { Schema, model, Types } = mongoose;

const calculatedPaymentOwedSchema = new Schema({
  trip_id: { type: Types.ObjectId, ref: "Trip", required: true },
  sender_id: { type: Types.ObjectId, ref: "User", required: true },
  receiver_id: { type: Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
});

module.exports = model("CalculatedPaymentOwed", calculatedPaymentOwedSchema);
