import { createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { BudgetState, CalculatedPaymentOwed, GroupPurchase, Transaction } from '~/types/budgetTypes';
import socketManager from '~/lib/socket';

/** @description Budget variables along with the reducer functions to modify them */

// Initial State
const initialState: BudgetState = {
	// Define initial state here
	calculatedPaymentsOwed: [],
	groupPurchases: [],
	transactions: [],
};

export const fetchBudgetData = createAsyncThunk<
	{ groupPurchases: GroupPurchase[]; transactions: Transaction[] },
	void
>('budget/fetchData', async () => {
	return await socketManager.emitWithCallback('budget:data:get', 15)
});

export const initGroupExpense = createAsyncThunk<
	GroupPurchase,
	{
		purchase_id: string;
		date: string;
		description: string;
		cost: number;
		split_type: string;
		splits?: Array<{ member_id: string; amount: number }>;
	}
>('budget/initGroupExpense', async (groupExpense) => {
	return await socketManager.emitWithCallback('budget:group:add', 15, groupExpense);
});

export const initTransaction = createAsyncThunk<
	string,
	Partial<Transaction>
>('budget/initTransaction', async (transaction) => {
	return await socketManager.emitWithCallback('budget:transactions:add', 15, transaction);
});

// Budget slice
const budgetSlice = createSlice({
	name: 'Budget Reducer',
	initialState,
	reducers: {
		setCalculatedPaymentsOwed(state, action: PayloadAction<CalculatedPaymentOwed[]>) {
			state.calculatedPaymentsOwed = action.payload;
		},
		setGroupPurchases(state, action: PayloadAction<GroupPurchase[]>) {
			state.groupPurchases = action.payload;
		},
		setTransactions(state, action: PayloadAction<Transaction[]>) {
			state.transactions = action.payload;
		},
		addTransaction(state, action: PayloadAction<Transaction>) {
			state.transactions.push(action.payload);
		},
		addGroupPurchase(state, action: PayloadAction<GroupPurchase>) {
			state.groupPurchases.push(action.payload);
		},
		clearBudgetData(state) {
			state.calculatedPaymentsOwed = [];
			state.groupPurchases = [];
			state.transactions = [];
		},
	},
	extraReducers: (builder) => {
		builder
			.addCase(fetchBudgetData.fulfilled, (state, action: PayloadAction<{ groupPurchases: GroupPurchase[]; transactions: Transaction[] }>) => {
				const { transactions, groupPurchases } = action.payload;
				state.groupPurchases = groupPurchases;
				state.transactions = transactions;
			})
			.addCase(fetchBudgetData.rejected, (_, { error }) => {
				console.error(error.message ?? 'Failed to fetch budget');
			})
			.addCase(fetchBudgetData.pending, (state) => {
				// Data will be set when fulfilled, no need to clear here since we clear on joinTripRoom.pending
			});
		builder
			.addCase(initGroupExpense.rejected, (state, { error }) => {
				console.error(error.message ?? 'Failed to add group expense');
			});
		builder
			.addCase(initTransaction.rejected, (state, { error }) => {
				console.error(error.message ?? 'Failed to add transaction');
			});
	},
});

// 4) Export actions and reducer
export const { setCalculatedPaymentsOwed, setGroupPurchases, setTransactions, addTransaction, addGroupPurchase, clearBudgetData } = budgetSlice.actions;

export default budgetSlice.reducer;
