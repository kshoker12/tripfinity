import { Schema, model, Types } from "mongoose";

const codeSchema = new Schema({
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
