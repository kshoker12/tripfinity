import { Schema, model } from "mongoose";

const itineraryDaySchema = new Schema({
    trip_id: {
        type: Schema.Types.ObjectId,
        ref: "Trip",
        required: true,
    },
    date: {
        type: String,
        required: true,
    }, // ISO date string
    activities: [
        {
            type: Schema.Types.ObjectId,
            ref: "Activity",
        },
    ],
});

export default model("ItineraryDay", itineraryDaySchema);
