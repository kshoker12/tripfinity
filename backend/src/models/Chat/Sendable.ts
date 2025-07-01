import { Schema, model, Types } from "mongoose";

const reactionSchema = new Schema({
    user_id: { type: Types.ObjectId, ref: "User", required: true },
    reaction: { type: String, required: true },
});

const sendableSchema = new Schema(
    {
        trip_id: { type: Types.ObjectId, ref: "Trip", required: true },
        user_id: { type: Types.ObjectId, ref: "User", required: true },
        time: { type: String, required: true },
        text: { type: String, required: true },
        type: { type: String, required: true }, // e.g., 'message', 'poll'
        active: { type: Boolean, default: true },
        pinned: { type: Boolean, default: false },
        reactions: {
            type: [reactionSchema],
            default: [],
        },
    },
    {
        discriminatorKey: "kind",
        timestamps: true,
    }
);

export default model("Sendable", sendableSchema);
