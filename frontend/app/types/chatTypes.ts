import type { User } from './appTypes';

export enum SendableTypes {
	MESSAGE = 'message',
	POLL = 'poll',
}

// Shared base interface from your `Sendable` Mongoose schema
interface BaseSendable {
	_id: string;
	trip_id: string;
	user_id: string;
	time: string;
	text: string;
	type: SendableTypes;
	active: boolean;
	pinned: boolean;
	reactions: MessageReaction[];
}

// Separate collection — fetched independently or joined manually
export interface MessageReaction {
	user_id: string;
	reaction: Reactions;
}

export interface Message extends BaseSendable {
	type: SendableTypes.MESSAGE;
	reactions: MessageReaction[];
}

export interface Poll extends BaseSendable {
	type: SendableTypes.POLL;
	reactions: MessageReaction[];
	options: PollOption[];
	votedUsers: string[];
}
export interface PollOption {
	name: string;
	votes: string[]; // user_ids
}

// Discriminated union for sendables
export type Sendable = Message | Poll;

export enum Reactions {
	LIKE = 'fa-thumbs-up',
	LOVE = 'fa-heart',
	DISLIKE = 'fa-thumbs-down',
}

export interface ChatState {
	chatName: string;
	messages: Sendable[];
	pinnedChat: boolean;
}
