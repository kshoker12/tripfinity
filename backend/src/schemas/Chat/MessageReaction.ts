import { Schema, model } from "mongoose";

const messageReactionSchema = new Schema({
    user_id: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    trip_id: {
        type: Schema.Types.ObjectId,
        ref: "Trip",
        required: true,
    },
    reaction: {
        type: String,
        required: true,
    },
    message_id: {
        type: Schema.Types.ObjectId,
        ref: "Message",
        required: true,
    },
});

export default model("MessageReaction", messageReactionSchema);
