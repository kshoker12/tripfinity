import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { BudgetState } from '~/types/budgetTypes';

/** @description Budget variables along with the reducer functions to modify them */
/** TODO: @Roman */

// Initial State
const initialState: BudgetState = {
	// Define initial state here
};

// Budget slice
const budgetSlice = createSlice({
	name: 'Budget Reducer',
	initialState,
	reducers: {},
});

// 4) Export actions and reducer
export const {} = budgetSlice.actions;

export default budgetSlice.reducer;
