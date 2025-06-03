import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { ModalState, type AppState } from '~/types/appTypes';

/** @description Globally shared variables among all widgets will be defined here, along with the reducer functions to modify them */

// Initial State
const initialState: AppState = {
	// Define initial state here
	modalState: ModalState.IDLE,
};

// App slice
const appSlice = createSlice({
	name: 'App Reducer',
	initialState,
	reducers: {
		setModalState(state, action: PayloadAction<ModalState>) {
			state.modalState = action.payload;
		},
	},
});

// 4) Export actions and reducer
export const { setModalState } = appSlice.actions;

export default appSlice.reducer;
