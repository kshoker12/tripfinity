import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { MapState } from '~/types/mapTypes';

/** @description Map variables along with the reducer functions to modify them */
/** TODO: @Billy */

// Initial State
const initialState: MapState = {
	// Define initial state here
};

// Map slice
const mapSlice = createSlice({
	name: 'Map Reducer',
	initialState,
	reducers: {},
});

// 4) Export actions and reducer
export const {} = mapSlice.actions;

export default mapSlice.reducer;
