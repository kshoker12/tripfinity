import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { WritableDraft } from 'immer';
import { SendableTypes, type ChatState, type Sendable, type Poll } from '~/types/chatTypes';

/** @description Chat variables along with the reducer functions to modify them */
/** TODO: @Karn */

// Initial State
const initialState: ChatState = {
	// Define initial state here
	chatName: '2025 Summer Trip',
	messages: [],
};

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
		togglePinMessage(state, action: PayloadAction<number>) {
			const message = state.messages[action.payload];
			if (message) {
				message.pinned = !message.pinned;
			}
		},
		votePoll(state, action: PayloadAction<{ pollIndex: number; userId: number; option: number }>) {
			const { pollIndex, userId, option } = action.payload;
			const poll = state.messages[pollIndex] as WritableDraft<Poll>;
			if (poll.type === SendableTypes.POLL) {
				if (poll.votedUsers.has(userId)) {
					poll.options.find((option) => option.votes.has(userId))?.votes.delete(userId);
				}
				poll.options[option].votes.add(userId);
			}
		},
	},
});

// 4) Export actions and reducer
export const { setChatName, sendMessage, deleteMessage, togglePinMessage, votePoll } = chatSlice.actions;

export default chatSlice.reducer;
