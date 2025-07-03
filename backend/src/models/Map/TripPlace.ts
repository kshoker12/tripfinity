import { Schema, model } from "mongoose";
import Trip from "../Trip";
import TripPlaceTag from './TripPlaceTag';

const tripPlaceSchema = new Schema({
    trip_id: {
        type: Schema.Types.ObjectId,
        ref: Trip,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    address: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        default: "",
    },
    googlePlaceId: {
        type: String,
        required: true,
    },
    location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
    },
    viewport: {
        east: { type: Number, required: true },
        north: { type: Number, required: true },
        south: { type: Number, required: true },
        west: { type: Number, required: true },
    },
    images: [{ type: String }],
    customInfo: {
        type: Map,
        of: new Schema(
            {
                value: { type: String, required: true },
                iconId: { type: String, default: null },
            },
            { _id: false }
        ),
    },
    tags: {
        type: [{
            type: Schema.Types.ObjectId,
            ref: TripPlaceTag
        }],
        required: true,
        default: () => []
    }
});

export default model("TripPlace", tripPlaceSchema);
