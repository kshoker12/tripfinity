import type { MapPlace, MapRoute } from "~/types/mapTypes";
import type { SocketController } from "./controllers";
import { fetchRoutes, fetchSavedPlaces, setRoutes, setSavedPlaces, setSelectedPlace } from "../slices/mapSlice";
import { debugLog } from "~/utils/helpers";

export default {
    initializations: [
        async (trip, socket, { dispatch }) => {
            dispatch(fetchRoutes());
            dispatch(fetchSavedPlaces());
        },
    ],
    listeners: {
        "map:updateRoutes": (trip, socket, { dispatch, getState }, newRoutes: MapRoute[]) => {
            debugLog("Received routes update");
            dispatch(setRoutes(newRoutes));
        },
        "map:updateSavedPlaces": (trip, socket, { dispatch, getState }, newSavedPlaces: MapPlace[]) => {
            debugLog("Received saved places update");
            dispatch(setSavedPlaces(newSavedPlaces));

            const mapState = getState().map;
            const selectedPlace = mapState.selectedPlace;
            if (!selectedPlace) return;

            const savedSelectedPlace = newSavedPlaces.find((savedPlace) => {
                return savedPlace.googlePlaceId === selectedPlace.googlePlaceId;
            });
            if (savedSelectedPlace) {
                // current selected place is saved, pull changes from other clients
                dispatch(setSelectedPlace(savedSelectedPlace));
            } else {
                // current selected place has just been unsaved by another client
                dispatch(setSelectedPlace({
                    ...selectedPlace,
                    _id: null
                }));
            }
        }
    }
} as SocketController;