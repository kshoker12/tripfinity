import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { BudgetState, calculatedPaymentOwed, groupPurchase, transaction } from '~/types/budgetTypes';

/** @description Budget variables along with the reducer functions to modify them */

const defaultTransactions: transaction[] = [
  { senderId: 5, receiverId: 1, amount: 20, date: '2025-06-01', method: 'cash' },
  { senderId: 2, receiverId: 5, amount: 15.5, date: '2025-06-03', method: 'etransfer' },
  { senderId: 3, receiverId: 1, amount: 10, date: '2025-06-05', method: 'credit' },
  { senderId: 4, receiverId: 2, amount: 30, date: '2025-06-07', method: 'cash' },
];

const defaultGroupPurchases: groupPurchase[] = [
  {
    date: '2025-06-02',
    purchaserId: 1,
    cost: 100,
    description: 'Groceries for group dinner',
    splitType: 'equal',
  },
  {
    date: '2025-06-04',
    purchaserId: 5,
    cost: 50,
    description: 'Movie night snacks',
    splitType: 'equal',
  },
  {
    date: '2025-06-06',
    purchaserId: 3,
    cost: 75,
    description: 'Gas for road trip',
    splitType: 'equal',
  },
];

const defaultCalculatedPaymentsOwed: calculatedPaymentOwed[] = [
  { senderId: 1, receiverId: 5, amount: 12.5 },
  { senderId: 2, receiverId: 1, amount: 25 },
  { senderId: 4, receiverId: 3, amount: 18.75 },
];

// Initial State
const initialState: BudgetState = {
	// Define initial state here
	calculatedPaymentsOwed: defaultCalculatedPaymentsOwed,
	groupPurchases: defaultGroupPurchases,
	transactions: defaultTransactions,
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
export const { setCalculatedPaymentsOwed, setGroupPurchases, setTransactions, addTransaction, addGroupPurchase } = budgetSlice.actions;

export default budgetSlice.reducer;
