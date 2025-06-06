import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { type AppState } from '~/types/appTypes';
import { createUser } from '~/utils/helpers';

/** @description Globally shared variables among all widgets will be defined here, along with the reducer functions to modify them */

// Initial State
const initialState: AppState = {
	users: [
		createUser(1, 'Karn', 'Shoker', 'kshoker1@student.ubc.ca', 'TripFinity'),
		createUser(2, 'Roman', 'Sinkus', 'roman.sinkus@student.ubc.ca', 'TripFinity'),
		createUser(3, 'Nariman', 'T', 'nariman.t@student.ubc.ca', 'TripFinity'),
		createUser(4, 'Dylan', 'Med', 'dylan@student.ubc.ca', 'TripFinity'),
		createUser(5, 'Billy', 'Li', 'billy.li@student.ubc.ca', 'TripFinity'),
	],
	activeUser: 1,
};

// App slice
const appSlice = createSlice({
	name: 'App Reducer',
	initialState,
	reducers: {
		setActiveUser(state, action: PayloadAction<number>) {
			state.activeUser = action.payload;
		},
	},
});

// 4) Export actions and reducer
export const { setActiveUser } = appSlice.actions;

export default appSlice.reducer;
