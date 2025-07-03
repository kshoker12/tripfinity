import type { Trip } from "~/types/appTypes";
import type { SocketController } from "./controllers";
import { setTrip } from "../slices/appSlice";

export default {
    listeners: {
        'trip:updateDetails:updated': (trip, socket, { dispatch }, updatedTrip: Trip) => {
            dispatch(setTrip(updatedTrip));
        },
        'trip:details:edited': (trip, socket, { dispatch }, tripData) => {
            console.log('Trip details edited:', tripData);
			dispatch(setTrip(tripData));
        }
    }
} as SocketController;