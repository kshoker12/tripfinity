import { Schema, model } from "mongoose";

const sendableSchema = new Schema(
    {
        trip_id: {
            type: Schema.Types.ObjectId,
            ref: "Trip",
            required: true,
        },
        user_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        time: {
            type: String,
            required: true,
        },
        text: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            required: true,
        }, // e.g., 'text', 'poll'
        active: {
            type: Boolean,
            default: true,
        },
        pinned: {
            type: Boolean,
            default: false,
        },
    },
    {
        discriminatorKey: "kind",
        timestamps: true,
    }
);

export default model("Sendable", sendableSchema);
