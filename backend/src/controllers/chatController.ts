import { Document } from "mongoose";
import Message from "../models/Chat/Message";
import Poll from "../models/Chat/Poll";
import Sendable from "../models/Chat/Sendable";
import type { SocketController } from "./controllers";
import type { Server as SocketIOServer, Socket } from "socket.io";
import { Poll as PollType, PollOption } from "../types/chatTypes";

export default {
    general: {
        "chat:messages:get": async (
            io: SocketIOServer,
            socket: Socket,
            { tripId }
        ) => {
            try {
                const sendables = await Sendable.find({ trip_id: tripId })
                    .sort({ time: 1 }) // optional: sort oldest -> newest
                    .lean(); // get plain JS objects

                socket.emit("chat:messages:data", sendables);
            } catch (error) {
                console.error("Error fetching messages:", error);
                socket.emit("chat:messages:error", {
                    message: "Failed to fetch messages",
                });
            }
        },
        "chat:sendable:create": async (
            io: SocketIOServer,
            socket: Socket,
            data
        ) => {
            console.log(data);
            try {
                let created;
                if (data.type === "message") {
                    created = await new Message(data).save();
                } else if (data.type === "poll") {
                    created = await new Poll(data).save();
                } else {
                    return socket.emit("chat:sendable:create:error", {
                        message: "Invalid kind. Must be 'Message' or 'Poll'.",
                    });
                }

                io.to(`trip-${data.trip_id}`).emit(
                    "chat:sendable:created",
                    created
                );
                socket.emit("chat:sendable:create:success", created);
            } catch (error) {
                console.error("Error creating sendable:", error);
                socket.emit("chat:sendable:create:error", {
                    message: "Failed to create sendable",
                });
            }
        },
        "chat:poll:vote": async (
            io: SocketIOServer,
            socket: Socket,
            { pollId, userId, optionIndex }
        ) => {
            try {
                // Load the poll from DB
                const poll = (await Poll.findById(pollId)) as Document &
                    PollType;

                if (!poll || poll.type !== "poll") {
                    return socket.emit("chat:poll:vote:error", {
                        message: "Poll not found or invalid",
                    });
                }

                const option = poll.options?.[optionIndex];
                if (!option) {
                    return socket.emit("chat:poll:vote:error", {
                        message: "Invalid option index",
                    });
                }

                let prevIndex = -1;
                poll.options.forEach((opt: PollOption, idx: number) => {
                    const i = opt.votes.indexOf(userId);
                    if (i !== -1) {
                        opt.votes.splice(i, 1);
                        prevIndex = idx;
                    }
                });

                if (prevIndex !== optionIndex) {
                    option.votes.push(userId);
                    if (!poll.votedUsers.includes(userId)) {
                        poll.votedUsers.push(userId);
                    }
                } else {
                    poll.votedUsers = poll.votedUsers.filter(
                        (uid) => uid !== userId
                    );
                }

                await poll.save();

                io.to(`trip-${poll.trip_id}`).emit("chat:poll:voted", poll);
                socket.emit("chat:poll:vote:success", poll);
            } catch (err) {
                console.error("❌ Error voting on poll:", err);
                socket.emit("chat:poll:vote:error", {
                    message: "Failed to vote",
                });
            }
        },
    },
} as SocketController;
