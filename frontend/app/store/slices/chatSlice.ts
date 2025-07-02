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

export const reactToMessage = createAsyncThunk<Sendable, { userId: string; reaction: string; sendableId: string }>('chat/reactToMessage', async ({ userId, reaction, sendableId }, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		socket.emit('chat:sendables:react', { sendableId, reaction, userId });

		socket.once('chat:sendables:react:success', (sendable: Sendable) => {
			console.log('Sendable React Success', sendable);
			resolve(sendable);
		});

		socket.once('chat:sendables:react:error', (err: { message: string }) => {
			console.log('❌ Sendable React failed', err);
			reject(rejectWithValue(err.message));
		});
	});
});

export const deleteMessage = createAsyncThunk<Sendable, string>('chat/deleteMessage', async (sendableId, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		socket.emit('chat:sendables:hide', sendableId);

		socket.once('chat:sendables:hide:success', (sendable: Sendable) => {
			console.log('Sendable hide Success', sendable);
			resolve(sendable);
		});

		socket.once('chat:sendables:hide:error', (err: { message: string }) => {
			console.log('❌ Sendable hide failed', err);
			reject(rejectWithValue(err.message));
		});
	});
});

export const togglePinnedMessage = createAsyncThunk<Sendable, string>('chat/pinMessage', async (sendableId, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		socket.emit('chat:sendables:pin', sendableId);

		socket.once('chat:sendables:pin:success', (sendable: Sendable) => {
			console.log('Sendable pin Success', sendable);
			resolve(sendable);
		});

		socket.once('chat:sendables:pin:error', (err: { message: string }) => {
			console.log('❌ Sendable pin failed', err);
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
		togglePinnedChat(state) {
			state.pinnedChat = !state.pinnedChat;
		},
		updateMessage(state, action: PayloadAction<Sendable>) {
			const index = state.messages.findIndex((mess) => mess._id === action.payload._id);
			if (index !== -1) state.messages[index] = action.payload;
		},
	},
	extraReducers: (builder) => {
		builder.addCase(fetchMessages.fulfilled, (state, action: PayloadAction<Sendable[]>) => {
			state.messages = action.payload;
		});
	},
});

// 4) Export actions and reducer
export const { setChatName, sendMessage, updateMessage, togglePinnedChat } = chatSlice.actions;

export default chatSlice.reducer;
