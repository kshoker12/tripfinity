import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { WritableDraft } from 'immer';
import { SendableTypes, type ChatState, type Sendable, type Poll, type MessageReaction } from '~/types/chatTypes';

/** @description Chat variables along with the reducer functions to modify them */
/** TODO: @Karn */

// Initial State
const initialState: ChatState = {
	// Define initial state here
	chatName: '2025 Summer Trip',
	messages: [],
	pinnedChat: false,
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
		togglePinnedChat(state) {
			state.pinnedChat = !state.pinnedChat;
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
					const prevOption = poll.options.find((opt) => opt.votes.has(userId));
					if (prevOption) {
						prevOption.votes.delete(userId);
					}
				} else {
					poll.votedUsers.add(userId);
				}
				poll.options[option].votes.add(userId);
			}
		},
		reactToMessage(state, action: PayloadAction<{ messageId: number; reaction: MessageReaction }>) {
			const { messageId, reaction } = action.payload;
			const message = state.messages[messageId];
			const currIndex = message.reactions.findIndex((messReaction: MessageReaction) => messReaction.userId === reaction.userId);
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
});

// 4) Export actions and reducer
export const { setChatName, sendMessage, deleteMessage, togglePinMessage, votePoll, reactToMessage, togglePinnedChat } = chatSlice.actions;

export default chatSlice.reducer;
