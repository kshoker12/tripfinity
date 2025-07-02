import { Types } from "mongoose";

export interface Activity {
    _id: Types.ObjectId;
    trip_id: Types.ObjectId;
    itinerary_id: Types.ObjectId;
    title: string;
    time: string;
    type: string;
    notes?: string;
}

export interface ItineraryDay {
    _id: Types.ObjectId;
    trip_id: Types.ObjectId;
    date: string;
    activities: Types.ObjectId[] | Activity[];
}
