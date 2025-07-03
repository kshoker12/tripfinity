import { Schema, model } from "mongoose";
import User from "../User";

const googleAccountSchema = new Schema({
    userID: {
        type: Schema.Types.ObjectId,
        ref: User,
        required: true,
    },
    access_token: {
        type: String,
        required: true,
    },
    refresh_token: {
        type: String,
        required: true,
    },
});

export default model("GoogleAccount", googleAccountSchema);
