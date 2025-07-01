import { Schema, model } from "mongoose";

const tripCodeSchema = new Schema({
    trip: {
        type: Schema.Types.ObjectId,
        ref: "Trip",
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    value: {
        type: String,
        required: true,
    },
});

export default model("TripCode", tripCodeSchema);
