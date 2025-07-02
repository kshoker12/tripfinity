import { Schema, model, Types } from "mongoose";

const documentSchema = new Schema({
    trip_id: {
        type: Types.ObjectId,
        ref: "Trip",
        required: true,
    },
    user_id: {
        type: Types.ObjectId,
        ref: "User",
        required: false,
    },
    name: {
        type: String,
        required: true,
    },
    url: {
        type: String,
        required: true,
    },
    aspectRatio: {
        type: Number,
        required: false,
    },
    type: {
        type: String,
        required: true,
    },
    kind: {
        type: String,
        enum: ["personal", "shared"],
        required: true,
    },
});

export default model("Document", documentSchema);
