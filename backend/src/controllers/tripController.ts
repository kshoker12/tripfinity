import Trip from "../models/Trip";
import type { SocketController } from "./controllers";
import type { Server as SocketIOServer, Socket } from "socket.io";

const tripController: SocketController = {
    general: {
        // "trip:get": async (io: SocketIOServer, socket: Socket, { tripId }) => {
        //     try {
        //         const trip = await Trip.findById(tripId);
        //         if (!trip) {
        //             socket.emit("trip:error", { message: "Trip not found." });
        //             return;
        //         }
        //         socket.emit("trip:data", trip);
        //     } catch (error) {
        //         console.error("Error fetching trip:", error);
        //         socket.emit("trip:error", { message: "Failed to fetch trip." });
        //     }
        // },
        // "trip:members:get": async (server, socket, { userId }) => {
        //     console.log("hello");
        // }
    },
    trip: {
        // "trip:members:get": async (
        //     sessionInfo,
        //     io: SocketIOServer,
        //     socket: Socket,
        //     _,
        //     { userIds }
        // ) => {
        //     try {
        //         const { tripId, userId } = sessionInfo;
        //         const trip = await Trip.findById(tripId).populate("members");
        //         if (!trip) throw new Error();

        //         console.log(trip);
        //         console.log(sessionInfo.tripId);
        //         socket.emit("trip:members:data", trip.members);
        //     } catch (error) {
        //         console.error("Error fetching trip members:", error);
        //         socket.emit("trip:members:error", {
        //             message: "Failed to fetch trip members.",
        //         });
        //     }
        // },
        "trip:details:edit": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            tripData
        ) => {
            try {
                const { tripId } = sessionInfo;
                const updatedTrip = await Trip.findByIdAndUpdate(
                    tripId,
                    {
                        $set: {
                            name: tripData.name,
                            description: tripData.description,
                            destination: tripData.destination,
                            startDate: tripData.startDate,
                            endDate: tripData.endDate,
                            members: tripData.members,
                        },
                    },
                    { new: true }
                ).populate({
                    path: "members",
                    select: "-password"
                }).exec();

                if (!updatedTrip) {
                    socket.emit("trip:details:error", {
                        message: "Trip not found.",
                    });
                    return;
                }

                // Emit the updated trip to all sockets in the room
                io.to(sessionInfo.roomName).emit(
                    "trip:details:edited",
                    updatedTrip
                );
                
                callback!({ data: null });
            } catch (error) {
                console.error("Error updating trip details:", error);
                callback!({ error: `Failed to update trip details: ${(error as Error).message}` });
            }
        }
    },
};

export default tripController;
