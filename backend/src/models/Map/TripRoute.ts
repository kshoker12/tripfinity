import { Schema, model } from "mongoose";
import Trip from "../Trip";
import ItineraryDay from "../Itinerary/ItineraryDay";
import TripPlaceTag from "./TripPlaceTag";

const mapRouteStopSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
        },
        googlePlaceId: {
            type: String,
            default: null,
        },
        address: {
            type: String,
            default: null,
        },
        location: {
            lat: { type: Number },
            lng: { type: Number },
        },
        level: {
            type: Number,
            enum: [0, 1],
            required: true,
        },
        iconId: {
            type: String,
            default: null,
        },
    },
    { _id: false }
);

const tripRouteSchema = new Schema({
    trip_id: {
        type: Schema.Types.ObjectId,
        ref: Trip,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    description: { type: String, required: true },
    images: [{ type: String }],
    from: {
        type: mapRouteStopSchema,
        required: true,
    },
    stops: {
        type: [mapRouteStopSchema],
        required: true,
        default: () => [],
    },
    to: {
        type: mapRouteStopSchema,
        required: true,
    },
    travelMode: {
        type: String,
        enum: ["WALKING", "BICYCLING", "DRIVING", "TRANSIT"],
        required: true,
    },
    tags: {
        type: [{
            type: Schema.Types.ObjectId,
            ref: TripPlaceTag,
        }],
        required: true,
        default: () => []
    },
    itineraryItem: {
        type: Schema.Types.ObjectId,
        ref: ItineraryDay,
        default: null,
    },
});

export default model("TripRoute", tripRouteSchema);
