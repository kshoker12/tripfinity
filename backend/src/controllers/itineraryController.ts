import ItineraryDay from "../models/Itinerary/ItineraryDay";
import type { SocketController } from "./controllers";
import { Server as SocketIOServer, Socket } from "socket.io";

const itineraryController: SocketController = {
    general: {},
    trip: {
        "itinerary:days:get": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback
        ) => {
            try {
                const days = await ItineraryDay.find({ trip_id: sessionInfo.tripId });
                callback!({data: days});
            } catch (err: unknown) {
                console.error("❌ Failed to fetch itinerary days:", err);
                callback!({ error: `Failed to fetch itinerary days: ${(err as Error).message}`});
            }
        },
        "itinerary:initDays": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            { startDate, endDate }
        ) => {
            try {
                await ItineraryDay.deleteMany({ trip_id: sessionInfo.tripId });
                const itineraryDays: any[] = [];
                const cursor = new Date(startDate);
                const end = new Date(endDate);

                while (cursor <= end) {
                    const dateStr = cursor.toISOString().slice(0, 10);
                    const newDay = await ItineraryDay.create({
                        trip_id: sessionInfo.tripId,
                        date: dateStr,
                        activities: [],
                    });
                    itineraryDays.push(newDay);
                    cursor.setDate(cursor.getDate() + 1);
                }
                io.to(`trip-${sessionInfo.tripId}`).emit(
                    "itinerary:days:created",
                    itineraryDays
                );
                callback!({ data: 'success'});
            } catch (err: unknown) {
                console.error("❌ Failed to init itinerary days:", err);
                callback!({ error: `Failed to initialize itinerary days: ${(err as Error).message}`});
            }
        },
        "itinerary:activity:add": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            { activity, dayId }
        ) => {
            try {
                const day = await ItineraryDay.findById(dayId);
                if (!day) throw new Error("Day not found");

                day.activities.push(activity);
                await day.save();

                io.to(`trip-${sessionInfo.tripId}`).emit(
                    "itinerary:activity:added",
                    {
                        dayId: day._id,
                        activity: day.activities[day.activities.length - 1],
                    }
                );
                callback!({data: 'success'});
            } catch (err) {
                console.error("❌ Error adding activity:", err);
                callback!({error: `Failed to add activity: ${(err as Error).message}`});
            }
        },
        "itinerary:activity:delete": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            { activityId, dayId }
        ) => {
            try {
                const updated = await ItineraryDay.findByIdAndUpdate(
                    dayId,
                    {
                        $pull: { activities: { _id: activityId } },
                    },
                    { new: true }
                );

                if (!updated) {
                    return socket.emit("itinerary:activity:delete:error", {
                        message: "Itinerary day not found",
                    });
                }

                io.to(`trip-${sessionInfo.tripId}`).emit(
                    "itinerary:activity:deleted",
                    {
                        dayId,
                        activityId,
                    }
                );
                callback!({data: 'success'});
            } catch (error) {
                console.error("❌ Error deleting activity:", error);
                callback!({ error: `Failed to delete activity: ${(error as Error).message}`});
            }
        },
        "itinerary:activity:update": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            { dayId, activityId, updatedActivity }
        ) => {
            try {
                const updated = await ItineraryDay.findOneAndUpdate(
                    {
                        _id: dayId,
                        "activities._id": activityId,
                    },
                    {
                        $set: {
                            "activities.$.title": updatedActivity.title,
                            "activities.$.time": updatedActivity.time,
                            "activities.$.type": updatedActivity.type,
                            "activities.$.notes": updatedActivity.notes,
                        },
                    },
                    { new: true }
                );

                if (!updated) throw new Error(`Activity not found`);

                const updatedAct = updated.activities.find(
                    (act) => act._id.toString() === activityId
                );

                // Emit to room
                io.to(`trip-${sessionInfo.tripId}`).emit(
                    "itinerary:activity:updated",
                    {
                        dayId,
                        activity: updatedAct,
                    }
                );
                callback!({ data: 'success'});
            } catch (err) {
                console.error("❌ Error updating activity:", err);
                callback!({ error: `Failed to update activity: ${(err as Error).message}`});
            }
        },
    },
};

export default itineraryController;
