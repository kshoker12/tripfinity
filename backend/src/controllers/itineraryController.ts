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
            _,
            tripId
        ) => {
            try {
                const days = await ItineraryDay.find({ trip_id: tripId });
                socket.emit("itinerary:days:data", days);
            } catch (err: unknown) {
                console.error("❌ Failed to fetch itinerary days:", err);
                socket.emit("itinerary:days:get:error", {
                    message: "Failed to fetch itinerary days",
                });
            }
        },
        "itinerary:initDays": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            _,
            { startDate, endDate }
        ) => {
            try {
                await ItineraryDay.deleteMany({ trip_id: sessionInfo.tripId });
                const itineraryDays = [];
                let cursor = new Date(startDate);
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
                socket.emit("itinerary:initDays:success", itineraryDays);
            } catch (err: unknown) {
                console.error("❌ Failed to init itinerary days:", err);
                socket.emit("itinerary:initDays:error", {
                    message: "Failed to initialize itinerary days",
                });
            }
        },
        "itinerary:activity:add": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            _,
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
            } catch (err) {
                console.error("❌ Error adding activity:", err);
                socket.emit("itinerary:activity:add:error", {
                    message: "Failed to add activity",
                });
            }
        },
        "itinerary:activity:delete": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            _,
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
            } catch (error) {
                console.error("❌ Error deleting activity:", error);
                socket.emit("itinerary:activity:delete:error", {
                    message: "Failed to delete activity",
                });
            }
        },
        "itinerary:activity:update": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            _,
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

                if (!updated) {
                    return socket.emit("itinerary:activity:update:error", {
                        message: "Activity not found",
                    });
                }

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

                socket.emit("itinerary:activity:update:success", "success");
            } catch (err) {
                console.error("❌ Error updating activity:", err);
                socket.emit("itinerary:activity:update:error", {
                    message: "Failed to update activity",
                });
            }
        },
    },
};

export default itineraryController;
