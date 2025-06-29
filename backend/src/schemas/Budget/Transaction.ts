import { Schema, model, Types } from "mongoose";

const transactionSchema = new Schema({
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
    date: {
        type: String,
        required: true,
    }, // e.g., ISO string
    method: {
        type: String,
        required: true,
    }, // e.g., "cash", "etransfer"
});

export default model("Transaction", transactionSchema);
