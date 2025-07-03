import { Schema, model } from "mongoose";
import Trip from "../Trip";

const tripPlaceTagSchema = new Schema({
    trip_id: {
        type: Schema.Types.ObjectId,
        ref: Trip,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    color: {
        type: String,
        required: true,
    }, // e.g. hex code
    iconId: {
        type: String,
        default: null,
    },
});

export default model("TripPlaceTag", tripPlaceTagSchema);
