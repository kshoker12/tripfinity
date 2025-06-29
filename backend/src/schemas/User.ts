import { Schema, model, Types } from "mongoose";

const userSchema = new Schema({
    username: {
        type: String,
        required: true,
        unique: true,
    },
    firstName: {
        type: String,
        required: true,
    },
    lastName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    friends: [
        {
            type: Types.ObjectId,
            ref: "User",
        },
    ],
    photo: {
        type: String,
    },
    trips: [
        {
            type: Types.ObjectId,
            ref: "Trip",
        },
    ],
});

export default model("User", userSchema);
