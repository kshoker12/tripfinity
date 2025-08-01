import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import socketManager from '~/lib/socket';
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

export const createSendable = createAsyncThunk<
	Sendable, 
	CreateSendablePayload
>('chat/createSendable', async (payload) => {
	return await socketManager.emitWithCallback('chat:sendable:create', 15, payload);
});

interface VotePayload {
	pollId: string;
	userId: string;
	optionIndex: number;
}

export const votePoll = createAsyncThunk<
	Poll, 
	VotePayload
>('chat/votePoll', async ({ pollId, userId, optionIndex }, _) => {
	return await socketManager.emitWithCallback('chat:poll:vote', 15, {pollId, userId, optionIndex});
});

export const reactToMessage = createAsyncThunk<
	Sendable, 
	{ userId: string; reaction: string; sendableId: string }
>('chat/reactToMessage', async ({ userId, reaction, sendableId }, _) => {
	return await socketManager.emitWithCallback('chat:sendables:react', 15, {sendableId, reaction, userId});
});

export const deleteMessage = createAsyncThunk<
	Sendable, 
	string
>('chat/deleteMessage', async (sendableId, _) => {
	return await socketManager.emitWithCallback('chat:sendables:hide', 15, sendableId);
});

export const togglePinnedMessage = createAsyncThunk<
	Sendable, 
	string
>('chat/pinMessage', async (sendableId, _) => {
	return await socketManager.emitWithCallback('chat:sendables:pin', 15, sendableId);
});

export const fetchMessages = createAsyncThunk<Sendable[]>('chat/fetchMessages', async () => {
	return await socketManager.emitWithCallback('chat:messages:get', 15);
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
		builder
			.addCase(fetchMessages.fulfilled, (state, action: PayloadAction<Sendable[]>) => {
				state.messages = action.payload;
			})
			.addCase(fetchMessages.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Faield to fetch messages');
			})
			.addCase(fetchMessages.pending, ( state ) => {
				state.messages = [];
			})
		builder.addCase(createSendable.rejected, (state, { error}) => {
			console.error(error.message ?? 'Failed to create sendable');
		});
		builder.addCase(votePoll.rejected, (state, {error}) => {
			console.error(error.message ?? 'Failed to vote in poll');
		});
		builder.addCase(reactToMessage.rejected, (state, { error}) => {
			console.error(error.message ?? 'Failed to react to message');
		});
		builder.addCase(deleteMessage.rejected, ( state, { error }) => {
			console.error(error.message ?? 'Failed to delete message'); 
		});
		builder.addCase(togglePinnedMessage.rejected, ( state, { error }) => {
			console.error(error.message ?? 'Failed to pin message');
		});
	},
});

// 4) Export actions and reducer
export const { setChatName, sendMessage, updateMessage, togglePinnedChat } = chatSlice.actions;

export default chatSlice.reducer;
