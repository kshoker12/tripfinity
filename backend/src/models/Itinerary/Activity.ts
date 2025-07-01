import { Schema, model } from "mongoose";

const activitySchema = new Schema({
    trip_id: {
        type: Schema.Types.ObjectId,
        ref: "Trip",
        required: true,
    },
    itinerary_id: {
        type: Schema.Types.ObjectId,
        ref: "ItineraryDay",
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    time: {
        type: String,
        required: true,
    }, // e.g. '14:00' or ISO string
    type: {
        type: String,
        required: true,
    }, // e.g., 'meal', 'travel', 'event'
    notes: {
        type: String,
    },
});

export default model("Activity", activitySchema);
