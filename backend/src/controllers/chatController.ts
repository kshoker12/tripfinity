import mongoose, { Document } from "mongoose";
import Message from "../models/Chat/Message";
import Poll from "../models/Chat/Poll";
import Sendable from "../models/Chat/Sendable";
import type { SocketController } from "./controllers";
import { Server as SocketIOServer, Socket } from "socket.io";
import { Poll as PollType, PollOption } from "../types/chatTypes";

const chatController: SocketController = {
    general: {},
    trip: {
        "chat:messages:get": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback
        ) => {
            try {
                const sendables = await Sendable.find({ trip_id: sessionInfo.tripId })
                    .sort({ time: 1 }) // optional: sort oldest -> newest
                    .lean(); // get plain JS objects
                callback!({data: sendables});
            } catch (error) {
                console.error("Error fetching messages:", error);
                callback!({error: `Failed to fetch messages: ${(error as Error).message}`});
            }
        },
        "chat:sendable:create": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            data
        ) => {
            try {
                let created;
                if (data.type === "message") {
                    created = await new Message(data).save();
                } else if (data.type === "poll") {
                    created = await new Poll(data).save();
                } else {
                    throw new Error('Invalid kind. must be Message or Poll');
                }

                io.to(`trip-${data.trip_id}`).emit(
                    "chat:sendable:created",
                    created
                );
                callback!({data: 'success'});
            } catch (error) {
                console.error("Error creating sendable:", error);
                callback!({error: `Failed to create sendable: ${(error as Error).message}`});
            }
        },
        "chat:poll:vote": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            { pollId, userId, optionIndex }
        ) => {
            try {
                // Load the poll from DB
                const poll = (await Poll.findById(pollId)) as Document & PollType;

                if (!poll || poll.type !== "poll") throw new Error(`Poll not found or invalid`);

                const option = poll.options?.[optionIndex];
                if (!option) throw new Error(`Invalid option index`);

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

                io.to(`trip-${poll.trip_id}`).emit(
                    "chat:sendable:updated",
                    poll
                );
                callback!({data: 'success'});
            } catch (err) {
                console.error("❌ Error voting on poll:", err);
                callback!({error: `Failed to vote: ${(err as Error).message}`});
            }
        },
        "chat:sendables:pin": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            sendableId
        ) => {
            try {
                const sendable = await Sendable.findById(sendableId);
                if (!sendable) throw new Error("Sendable not found");
                sendable.pinned = !sendable.pinned;
                await sendable.save();
                io.to(`trip-${sendable.trip_id}`).emit(
                    "chat:sendable:updated",
                    sendable
                );
                callback!({data: 'success'});
            } catch (err: unknown) {
                console.error("❌ Error pinning message:", err);
                callback!({error: `Failed to update reaction: ${(err as Error).message}`});
            }
        },
        "chat:sendables:hide": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            sendableId
        ) => {
            try {
                const sendable = await Sendable.findById(sendableId);
                if (!sendable) throw new Error("Sendable not found");
                sendable.active = !sendable.active;
                await sendable.save();
                io.to(`trip-${sendable.trip_id}`).emit(
                    "chat:sendable:updated",
                    sendable
                );
                callback!({data: 'success'});
            } catch (err: unknown) {
                console.error("❌ Error pinning message:", err);
                callback!({error: `Failed to update reaction: ${(err as Error).message}`});
            }
        },
        "chat:sendables:react": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            { sendableId, userId, reaction }
        ) => {
            try {
                const sendable = await Sendable.findById(sendableId);
                if (!sendable) {
                    throw new Error("Sendable not found");
                }
                const userIndex = sendable.reactions.findIndex(
                    (r) => r.user_id === userId
                );

                if (userIndex !== -1) {
                    const existingReaction = sendable.reactions[userIndex];
                    if (existingReaction.reaction === reaction) {
                        sendable.reactions.splice(userIndex, 1);
                    } else {
                        sendable.reactions[userIndex].reaction = reaction;
                    }
                } else {
                    sendable.reactions.push({
                        user_id: new mongoose.Types.ObjectId(userId),
                        reaction,
                    });
                }

                await sendable.save();
                io.to(`trip-${sendable.trip_id}`).emit(
                    "chat:sendable:updated",
                    sendable
                );
                callback!({data: 'success'});
            } catch (err: unknown) {
                console.error("❌ Error toggling reaction:", err);
                callback!({error: `Failed to update reaction: ${(err as Error).message}`});
            }
        },
    },
};

export default chatController;
