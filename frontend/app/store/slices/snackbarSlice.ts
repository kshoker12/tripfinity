import type { PayloadAction } from '@reduxjs/toolkit';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { v4 as uuid } from 'uuid';
import type { SnackbarItem, SnackbarState } from '~/types/snackbarTypes';
import type { AppDispatch, RootState } from '../store';

const initialState: SnackbarState = {
	itemStack: [],
	items: {},
};

export const registerSnackbarItems = createAsyncThunk<
	void,
	SnackbarItem[],
	{
        state: RootState,
		dispatch: AppDispatch;
	}
>('snackbar/push', (messages, { getState, dispatch }) => {
    const messageStack = getState().snackbar.itemStack;
    for (const message of messages) {
        // ignore the ID set, ensure that the message IDs are unique
        message.id = uuid().toString();
        while (messageStack.includes(message.id)) {
            message.id = uuid().toString();
        }
        if ((message.closeReason ?? 'timeout') === 'timeout') {
            setTimeout(
                () => dispatch(popMessages([message.id])),
                (message.timeout ?? 5) * 1000
            );
        }
    }
    dispatch(pushSnackbarItems(messages));
});

// Budget slice
const snackbarSlice = createSlice({
	name: 'Message Snackbar Reducer',
	initialState,
	reducers: {
		pushSnackbarItems(state, { payload: messages }: PayloadAction<SnackbarItem[]>) {
            const newMessages: Record<string, SnackbarItem> = {};
            const newMessageIds = messages.map((message) => {
                newMessages[message.id] = message;
                return message.id;
            });
            state.itemStack = [...state.itemStack, ...newMessageIds];
            state.items = { ...state.items, ...newMessages };
		},
		popMessages(state, { payload: messageIds }: PayloadAction<string[]>) {
			state.itemStack = state.itemStack.filter((messageId) => !messageIds.includes(messageId));
			for (const messageId of messageIds) {
				delete state.items[messageId];
			}
		},
	}
});

export const { pushSnackbarItems, popMessages } = snackbarSlice.actions;

export default snackbarSlice.reducer;
