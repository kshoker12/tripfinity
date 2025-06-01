import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { DocumentState } from '~/types/documentTypes';

/** @description Document variables along with the reducer functions to modify them */
/** TODO: @Dylan */

// Initial State
const initialState: DocumentState = {
	// Define initial state here
};

// Document slice
const documentSlice = createSlice({
	name: 'Document Reducer',
	initialState,
	reducers: {},
});

// 4) Export actions and reducer
export const {} = documentSlice.actions;

export default documentSlice.reducer;
