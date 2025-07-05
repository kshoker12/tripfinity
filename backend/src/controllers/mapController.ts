import { Types } from "mongoose";
import TripPlace from "../models/Map/TripPlace";
import TripRoute from "../models/Map/TripRoute";
import type { SocketController } from "./controllers";

export default {
    trip: {
        "map:getRoutes": async ({ tripId }, _, __, callback) => {
            try {
                const routes = await TripRoute.find({ trip_id: tripId }).populate("tags").exec();
                callback!({ data: routes });
            } catch (error) {
                console.error("Error fetching saved places:", error);
                callback!({ error: `Failed to get routes: ${(error as Error).message}` });
            }
        },
        "map:saveRoute": async ({ tripId, roomName }, server, sender, callback, route) => {
            try {
                if (route._id) {
                    await TripRoute.findOneAndUpdate(
                        { _id: route._id, trip_id: tripId },
                        route,
                        { upsert: true, new: true, setDefaultsOnInsert: true }
                    );
                } else {
                    const newRoute = new TripRoute({
                        ...route,
                        trip_id: tripId
                    });
                    await newRoute.save();
                }

                const routes = await TripRoute.find({ trip_id: tripId }).populate("tags").exec();
                server.in(roomName).emit("map:updateRoutes", routes);

                // notify sender that saveRoute action was successful
                callback!({ data: null });
            } catch (error) {
                console.error("Error saving route:", error);
                callback!({ error: `Failed to save route: ${(error as Error).message}` });
            }
        },
        "map:getSavedPlaces": async ({ tripId }, _, __, callback) => {
            try {
                const savedPlaces = await TripPlace.find({ trip_id: tripId }).populate("tags").exec();
                callback!({ data: savedPlaces });
            } catch (error) {
                console.error("Error fetching saved places:", error);
                callback!({ error: `Failed to get saved places: ${(error as Error).message}` });
            }
        },
        "map:savePlace": async ({ tripId, roomName }, server, socket, callback, newPlace) => {
            try {
                const place = new TripPlace(newPlace);
                place.trip_id = new Types.ObjectId(tripId);
                await place.save();

                const places = await TripPlace.find({ trip_id: tripId }).populate("tags").exec();
                server.in(roomName).emit("map:updateSavedPlaces", places);

                // notify sender that savePlace action was successful
                callback!({ data: null });
            } catch (error) {
                console.error("Error saving place:", error);
                callback!({ error: `Failed to save place: ${(error as Error).message}` });
            }
        },
        "map:unsavePlace": async ({ tripId, roomName }, server, _, callback, place) => {
            try {
                await TripPlace.findByIdAndDelete(place._id).exec();

                const places = await TripPlace.find({ trip_id: tripId }).populate("tags").exec();
                server.in(roomName).emit("map:updateSavedPlaces", places);

                // notify the sender that unsavePlace action was successful
                callback!({ data: null });
            } catch (error) {
                console.error("Error saving place:", error);
                callback!({ error: `Failed to unsave place: ${(error as Error).message}` });
            }
        }
    }
} as SocketController;