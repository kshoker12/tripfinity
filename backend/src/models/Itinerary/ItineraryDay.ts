import { Schema, model } from "mongoose";
import Trip from "../Trip";

export const activitySubSchema = new Schema({
    trip_id: {
        type: Schema.Types.ObjectId,
        ref: Trip,
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    time: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        required: true,
    },
    notes: {
        type: String,
    },
});

const itineraryDaySchema = new Schema({
    trip_id: {
        type: Schema.Types.ObjectId,
        ref: "Trip",
        required: true,
    },
    date: {
        type: String,
        required: true,
    },
    activities: {
        type: [activitySubSchema],
        default: [],
    },
});

export default model("ItineraryDay", itineraryDaySchema);
