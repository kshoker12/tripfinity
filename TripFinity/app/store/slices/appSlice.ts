import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { AppState } from '~/types/appTypes';

/** @description Globally shared variables among all widgets will be defined here, along with the reducer functions to modify them */

// Initial State
const initialState: AppState = {
	// Define initial state here
};

// App slice
const appSlice = createSlice({
	name: 'App Reducer',
	initialState,
	reducers: {},
});

// 4) Export actions and reducer
export const {} = appSlice.actions;

export default appSlice.reducer;
