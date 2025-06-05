import type { User } from './appTypes';

export enum SendableTypes {
	MESSAGE = 'message',
	POLL = 'poll',
}

export interface Message {
	time: string;
	senderId: number;
	text: string;
	type: SendableTypes;
	active: boolean;
	pinned: boolean;
}

export interface PollOption {
	name: string;
	votes: Set<number>;
}

export interface Poll extends Message {
	options: PollOption[];
	votedUsers: Set<number>;
}

export type Sendable = Message | Poll;

export interface ChatState {
	chatName: string;
	messages: Sendable[];
}
