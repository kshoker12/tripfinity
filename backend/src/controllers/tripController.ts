import mongoose from "mongoose";
import Trip from "../models/Trip";
import User from "../models/User";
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
                const session = await mongoose.startSession();
                const savedTrip = await session.withTransaction(async () => {
                    const tripToUpdate = await Trip.findById(tripId);
                    if (!tripToUpdate) throw new Error('No Trip Found');
                    const originalMembers = tripToUpdate.members;
                    const membersToKick = originalMembers.filter(id => !tripData.members.includes(String(id)));
                    const membersToAdd = tripData.members.filter((id: mongoose.Types.ObjectId) => !originalMembers.includes(id));
                    tripToUpdate.name = tripData.name;
                    tripToUpdate.description = tripData.description;
                    tripToUpdate.startDate = tripData.startDate;
                    tripToUpdate.endDate = tripData.endDate;
                    tripToUpdate.members = tripData.members;
                    await tripToUpdate.save();
                    await tripToUpdate.populate('members');
                    
                    await User.updateMany({
                        _id: { $in: membersToAdd }
                    }, {
                        $addToSet: { trips: tripToUpdate!._id.toHexString() }
                    }).exec();

                    await User.updateMany({
                        _id: { $in: membersToKick}
                    }, {
                        $pull: { trips: tripToUpdate!._id.toHexString()}
                    });    
                    return tripToUpdate;
                });
                

                // Emit the updated trip to all sockets in the room
                io.to(sessionInfo.roomName).emit(
                    "trip:details:edited",
                    savedTrip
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
