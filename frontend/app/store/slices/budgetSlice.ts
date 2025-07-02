import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { BudgetState, CalculatedPaymentOwed, GroupPurchase, Transaction } from '~/types/budgetTypes';
import type { RootState } from '../store';
import { socketManager } from '~/lib/socket';

/** @description Budget variables along with the reducer functions to modify them */

// Initial State
const initialState: BudgetState = {
	// Define initial state here
	calculatedPaymentsOwed: [],
	groupPurchases: [],
	transactions: [],
};

export const fetchBudgetData = createAsyncThunk<{ groupPurchases: GroupPurchase[]; transactions: Transaction[] }, void>('budget/fetchData', async (_, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		socket.emit('budget:data:get');

		socket.once('budget:data:success', ({ groupPurchases, transactions }) => {
			resolve({ groupPurchases, transactions });
		});

		socket.once('budget:data:error', (err) => {
			reject(rejectWithValue(err.message));
		});
	});
});

export const initGroupExpense = createAsyncThunk<GroupPurchase, Partial<GroupPurchase>>('budget/initGroupExpense', async (groupExpense, { rejectWithValue, getState }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		socket.emit('budget:group:add', groupExpense);

		socket.once('budget:group:add:success', (message) => {
			resolve(message);
		});

		socket.once('budget:group:add:error', (err) => {
			reject(rejectWithValue(err.message));
		});
	});
});

export const initTransaction = createAsyncThunk<string, Partial<Transaction>>('budget/initTransaction', async (transaction, { rejectWithValue, getState }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		socket.emit('budget:transactions:add', transaction);

		socket.once('budget:transactions:add:success', (message) => {
			resolve(message);
		});

		socket.once('budget:transactions:add:error', (err) => {
			reject(rejectWithValue(err.message));
		});
	});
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
	},
	extraReducers: (builder) => {
		builder.addCase(fetchBudgetData.fulfilled, (state, action: PayloadAction<{ groupPurchases: GroupPurchase[]; transactions: Transaction[] }>) => {
			const { transactions, groupPurchases } = action.payload;
			state.groupPurchases = groupPurchases;
			state.transactions = transactions;
		});
	},
});

// 4) Export actions and reducer
export const { setCalculatedPaymentsOwed, setGroupPurchases, setTransactions, addTransaction, addGroupPurchase } = budgetSlice.actions;

export default budgetSlice.reducer;
