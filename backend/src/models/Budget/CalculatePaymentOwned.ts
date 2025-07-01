import { Schema, model, Types } from "mongoose";

const calculatedPaymentOwedSchema = new Schema({
    trip_id: {
        type: Types.ObjectId,
        ref: "Trip",
        required: true,
    },
    sender_id: {
        type: Types.ObjectId,
        ref: "User",
        required: true,
    },
    receiver_id: {
        type: Types.ObjectId,
        ref: "User",
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
});

export default model("CalculatedPaymentOwed", calculatedPaymentOwedSchema);
