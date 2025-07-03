import type { ItineraryDay } from "~/types/itinerariesTypes";
import { addActivity, fetchItineraryDays, removeActivity, setItineraryDays, updateActivity } from "../slices/itinerariesSlice";
import type { SocketController } from "./controllers";

export default {
    initializations: [
        async (trip, socket, { dispatch }) => {
            dispatch(fetchItineraryDays(trip._id));
        }
    ],
    listeners: {
        'itinerary:activity:added': (trip, socket, { dispatch }, { dayId, activity }) => {
            dispatch(addActivity({ dayId, activity }));
        },
        'itinerary:activity:deleted': (trip, socket, { dispatch }, { dayId, activityId }) => {
            dispatch(removeActivity({ dayId, activityId }));
        },
        'itinerary:activity:updated': (trip, socket, { dispatch }, { dayId, activity }) => {
            dispatch(updateActivity({ dayId, activity }));
        },
        'itinerary:days:created': (trip, socket, { dispatch }, days: ItineraryDay[]) => {
            dispatch(setItineraryDays(days));
        },
    }
} as SocketController;