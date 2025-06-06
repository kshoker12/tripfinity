import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { ItinerariesState } from '~/types/itinerariesTypes';

/** @description Itineraries variables along with the reducer functions to modify them */
/** TODO: @TBA */

// Initial State
const initialState: ItinerariesState = {
	// Define initial state here
};

// itineraries slice
const itinerariesSlice = createSlice({
	name: 'Itineraries Reducer',
	initialState,
	reducers: {},
});

// 4) Export actions and reducer
export const {} = itinerariesSlice.actions;

export default itinerariesSlice.reducer;
