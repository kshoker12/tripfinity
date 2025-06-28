// src/store/slices/appSlice.ts
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { AppState, Trip, User } from '~/types/appTypes';
import { fetchUsers as fetchUsersApi, createUser as createUserApi } from '~/api/users';

// existing fetchUsers…
export const fetchUsers = createAsyncThunk<User[]>('app/fetchUsers', async (_, { rejectWithValue }) => {
	try {
		return await fetchUsersApi();
	} catch (err: any) {
		return rejectWithValue(err.message);
	}
});

// ⚡️ NEW: createUser thunk
export const createUser = createAsyncThunk<void, { firstname: string; lastname: string; email: string; password: string; trips: string[] }>('app/createUser', async (newUser, { rejectWithValue }) => {
	try {
		await createUserApi(newUser);
	} catch (err: any) {
		return rejectWithValue(err.message);
	}
});

const initialState: AppState = {
	users: [],
	activeUser: 1,
	trip: { id: '1', name: 'Tokyo, Japan', startDate: '2025-06-25', endDate: '2025-06-29', description: '' },
};

const appSlice = createSlice({
	name: 'app',
	initialState,
	reducers: {
		setActiveUser(state, action: PayloadAction<number>) {
			state.activeUser = action.payload;
		},
		setTrip(state, action: PayloadAction<Trip>) {
			state.trip = action.payload;
		},
		userAdded(state, action: PayloadAction<User>) {
			state.users.push(action.payload);
		},
	},
	extraReducers: (builder) => {
		builder.addCase(fetchUsers.fulfilled, (state, { payload }) => {
			state.users = payload;
		});
	},
});

export const { setActiveUser, setTrip, userAdded } = appSlice.actions;
export default appSlice.reducer;
