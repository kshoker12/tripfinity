import { Schema, model } from "mongoose";

const pollOptionSchema = new Schema({
    poll_id: {
        type: Schema.Types.ObjectId,
        ref: "Poll",
        required: true,
    },
    trip_id: {
        type: Schema.Types.ObjectId,
        ref: "Trip",
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    votes: {
        type: Number,
        default: 0,
    },
});

export default model("PollOption", pollOptionSchema);
