import { Schema, model } from "mongoose";

import Trip from "../Trip";

const codeSchema = new Schema({
    trip_id: {
        type: Schema.Types.ObjectId,
        ref: Trip,
        required: true,
    },
    user_id: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: false,
    },
    name: {
        type: String,
        required: true,
    },
    value: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        enum: ["personal", "shared"],
        required: true,
    },
});

export default model("Code", codeSchema);
