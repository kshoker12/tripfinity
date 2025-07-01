import { Types } from "mongoose";

export interface Reaction {
    user_id: Types.ObjectId;
    reaction: string;
}

export enum SendableType {
    MESSAGE = "message",
    POLL = "poll",
}

export interface SendableBase {
    _id: Types.ObjectId;
    trip_id: Types.ObjectId;
    user_id: Types.ObjectId;
    time: string;
    text: string;
    type: SendableType;
    active: boolean;
    pinned: boolean;
    reactions: Reaction[];
    createdAt: Date;
    updatedAt: Date;
    kind: "Message" | "Poll";
}

// Used by `Message` discriminator (no extra fields)
export interface Message extends SendableBase {
    kind: "Message";
}

// Poll option sub-document
export interface PollOption {
    name: string;
    votes: Types.ObjectId[];
}

// Used by `Poll` discriminator
export interface Poll extends SendableBase {
    kind: "Poll";
    options: PollOption[];
    votedUsers: Types.ObjectId[];
}

// Discriminated union if needed
export type Sendable = Message | Poll;
