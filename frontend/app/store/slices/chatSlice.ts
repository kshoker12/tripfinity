import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { WritableDraft } from 'immer';
import { socketManager } from '~/lib/socket';
import { SendableTypes, type ChatState, type Sendable, type Poll, type MessageReaction, type Message, type PollOption } from '~/types/chatTypes';

/** @description Chat variables along with the reducer functions to modify them */
/** TODO: @Karn */

// Initial State
const initialState: ChatState = {
	// Define initial state here
	chatName: '2025 Summer Trip',
	messages: [],
	pinnedChat: false,
};

interface CreateSendablePayload {
	trip_id: string | undefined;
	user_id: string | undefined;
	text: string;
	time: string;
	type: string;
	active: boolean;
	pinned: boolean;
	votedUsers?: string[]; // only for Poll
	options?: PollOption[];
}

export const createSendable = createAsyncThunk<Sendable, CreateSendablePayload>('chat/createSendable', async (payload, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		socket.emit('chat:sendable:create', payload);
		console.log('📡 Emitted chat:sendable:create', payload);

		socket.once('chat:sendable:create:success', (sendable: Sendable) => {
			console.log('✅ Received chat:sendable:create:success', sendable);
			resolve(sendable);
		});

		socket.once('chat:sendable:create:error', (error: { message: string }) => {
			console.error('❌ Received chat:sendable:create:error', error);
			reject(rejectWithValue(error.message));
		});
	});
});

interface VotePayload {
	pollId: string;
	userId: string;
	optionIndex: number;
}

export const votePoll = createAsyncThunk<Poll, VotePayload>('chat/votePoll', async ({ pollId, userId, optionIndex }, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		// Emit vote request
		socket.emit('chat:poll:vote', { pollId, userId, optionIndex });

		// Listen for success
		socket.once('chat:poll:vote:success', (updatedPoll: Poll) => {
			console.log('✅ Poll vote success:', updatedPoll);
			resolve(updatedPoll);
		});

		// Listen for error
		socket.once('chat:poll:vote:error', (err: { message: string }) => {
			console.error('❌ Poll vote failed:', err);
			reject(rejectWithValue(err.message));
		});
	});
});

export const fetchMessages = createAsyncThunk<Sendable[], string>('chat/fetchMessages', async (tripId, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		socket.emit('chat:messages:get', { tripId });
		console.log('📡 Emitted trip:get', tripId);

		socket.once('chat:messages:data', async (messages: Sendable[]) => {
			console.log('✅ Received chat:messages:data', messages);
			resolve(messages);
		});

		socket.once('chat:messages:error', (error: { message: string }) => {
			console.error('❌ Received chat:messages:error', error);
			reject(rejectWithValue(error.message));
		});
	});
});

// Chat slice
const chatSlice = createSlice({
	name: 'Chat Reducer',
	initialState,
	reducers: {
		setChatName(state, action: PayloadAction<string>) {
			state.chatName = action.payload;
		},
		sendMessage(state, action: PayloadAction<Sendable>) {
			state.messages.push(action.payload);
		},
		deleteMessage(state, action: PayloadAction<number>) {
			const message = state.messages[action.payload];
			if (message) {
				message.active = false;
			}
		},
		togglePinnedChat(state) {
			state.pinnedChat = !state.pinnedChat;
		},
		togglePinMessage(state, action: PayloadAction<number>) {
			const message = state.messages[action.payload];
			if (message) {
				message.pinned = !message.pinned;
			}
		},
		updateMessage(state, action: PayloadAction<Sendable>) {
			const index = state.messages.findIndex((mess) => mess._id === action.payload._id);
			if (index !== -1) state.messages[index] = action.payload;
		},
		reactToMessage(state, action: PayloadAction<{ messageId: number; reaction: MessageReaction }>) {
			const { messageId, reaction } = action.payload;
			const message = state.messages[messageId];
			const currIndex = message.reactions.findIndex((messReaction: MessageReaction) => messReaction.user_id === reaction.user_id);
			if (currIndex !== -1) {
				const currReaction = message.reactions[currIndex];
				if (currReaction.reaction === reaction.reaction) {
					message.reactions.splice(currIndex, 1);
				} else {
					currReaction.reaction = reaction.reaction;
				}
			} else {
				message.reactions.push(reaction);
			}
		},
	},
	extraReducers: (builder) => {
		builder.addCase(fetchMessages.fulfilled, (state, action: PayloadAction<Sendable[]>) => {
			state.messages = action.payload;
		});
	},
});

// 4) Export actions and reducer
export const { setChatName, sendMessage, deleteMessage, togglePinMessage, updateMessage, reactToMessage, togglePinnedChat } = chatSlice.actions;

export default chatSlice.reducer;
