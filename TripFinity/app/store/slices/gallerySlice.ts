import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { GalleryState } from '~/types/galleryTypes';

/** @description Gallery variables along with the reducer functions to modify them */
/** TODO: @Nariman */

// Initial State
const initialState: GalleryState = {
	// Define initial state here
};

// gallery slice
const gallerySlice = createSlice({
	name: 'Gallery Reducer',
	initialState,
	reducers: {},
});

// 4) Export actions and reducer
export const {} = gallerySlice.actions;

export default gallerySlice.reducer;
