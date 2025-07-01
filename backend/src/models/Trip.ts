import { Schema, model, Types } from "mongoose";

const tripSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    startDate: {
        type: String,
        required: true,
    },
    endDate: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    members: [
        {
            type: Types.ObjectId,
            ref: "User",
        },
    ],
    photo: {
        type: String,
    },
});

export default model("Trip", tripSchema);
