import { Schema, model } from "mongoose";
import Sendable from "./Sendable";

const pollOptionSchema = new Schema({
    name: { type: String, required: true },
    votes: [{ type: Schema.Types.ObjectId, ref: "User" }],
});

const pollSchema = new Schema({
    options: {
        type: [pollOptionSchema],
        required: true,
        default: [],
    },
    votedUsers: [{ type: Schema.Types.ObjectId, ref: "User", default: [] }],
});

// Discriminator properly typed!
const Poll = Sendable.discriminator("Poll", pollSchema);
export default Poll;
