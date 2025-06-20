import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { BudgetState, calculatedPaymentOwed, groupPurchase, transaction } from '~/types/budgetTypes';

/** @description Budget variables along with the reducer functions to modify them */
/** TODO: @Roman */

// Initial State
const initialState: BudgetState = {
	// Define initial state here
	calculatedPaymentsOwed: [],
	groupPurchases: [],
	transactions: []
};

// Budget slice
const budgetSlice = createSlice({
	name: 'Budget Reducer',
	initialState,
	reducers: {
		setCalculatedPaymentsOwed(state, action: PayloadAction<calculatedPaymentOwed[]>) {
			state.calculatedPaymentsOwed = action.payload;
		},
		setGroupPurchases(state, action: PayloadAction<groupPurchase[]>) {
			state.groupPurchases = action.payload;
		},
		setTransactions(state, action: PayloadAction<transaction[]>) {
			state.transactions = action.payload;
		},
		addTransaction(state, action: PayloadAction<transaction[]>) {
			state.transactions.push(...action.payload);
		},
		addGroupPurchase(state, action: PayloadAction<groupPurchase>) {
			state.groupPurchases.push(action.payload);
		},
	},
});

// 4) Export actions and reducer
export const {
	setCalculatedPaymentsOwed,
	setGroupPurchases,
	setTransactions,
	addTransaction,
	addGroupPurchase,
} = budgetSlice.actions;

export default budgetSlice.reducer;
