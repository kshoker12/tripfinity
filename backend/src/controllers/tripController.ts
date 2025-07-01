import Trip from "../models/Trip";
import User from "../models/User";
import type { SocketController } from "./controllers";
import type { Server as SocketIOServer, Socket } from "socket.io";

const tripController: SocketController = {
    general: {
        "trip:get": async (io: SocketIOServer, socket: Socket, { tripId }) => {
            try {
                const trip = await Trip.findById(tripId);
                if (!trip) {
                    socket.emit("trip:error", { message: "Trip not found." });
                    return;
                }

                socket.emit("trip:data", trip);
            } catch (error) {
                console.error("Error fetching trip:", error);
                socket.emit("trip:error", { message: "Failed to fetch trip." });
            }
        },
        "trip:members:get": async (
            io: SocketIOServer,
            socket: Socket,
            { userIds }
        ) => {
            try {
                const users = await User.find({ _id: { $in: userIds } });
                socket.emit("trip:members:data", users);
            } catch (error) {
                console.error("Error fetching trip members:", error);
                socket.emit("trip:members:error", {
                    message: "Failed to fetch trip members.",
                });
            }
        },
    },
};

export default tripController;
