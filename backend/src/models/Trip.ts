import { Schema, model } from "mongoose";
import User from "./User";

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
    members: {
        type: [
            {
                type: Schema.Types.ObjectId,
                ref: User,
            },
        ],
        required: true,
        default: () => []
    },
    photo: {
        type: String,
        default: null
    },
});

export default model("Trip", tripSchema);
