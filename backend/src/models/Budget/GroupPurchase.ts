import { Schema, model, Types } from "mongoose";

const groupPurchaseSchema = new Schema({
    trip_id: {
        type: Types.ObjectId,
        ref: "Trip",
        required: true,
    },
    date: {
        type: String,
        required: true,
    },
    purchase_id: {
        type: Types.ObjectId,
        required: true,
    }, // ID of related transaction/item
    cost: {
        type: Number,
        required: true,
    },
    split_type: {
        type: String,
        required: true,
    }, // e.g., "even", "custom"
    description: {
        type: String,
        required: true,
    },
});

export default model("GroupPurchase", groupPurchaseSchema);
