// src/store/slices/appSlice.ts
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { AppState, Trip, User } from '~/types/appTypes';
import { fetchUsers as fetchUsersApi, createUser as createUserApi } from '~/api/users';
import { getSocket } from '~/lib/socket';
import { fetchMessages } from './chatSlice';

// existing fetchUsers…
export const fetchUsers = createAsyncThunk<User[]>('app/fetchUsers', async (_, { rejectWithValue }) => {
	try {
		return await fetchUsersApi();
	} catch (err: any) {
		return rejectWithValue(err.message);
	}
});

export const createUserViaSocket = createAsyncThunk<any, any>('user/createViaSocket', async (userData, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = getSocket();
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		socket.emit('user:create', userData);
		console.log('sent emit');

		socket.once('user:create:success', (data) => resolve(data));
		socket.once('user:create:error', (error) => reject(rejectWithValue(error)));
	});
});

export const fetchTripMembersViaSocket = createAsyncThunk<User[], string[]>('app/fetchTripMembersViaSocket', async (memberIds, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = getSocket();
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		socket.off('trip:members:data');
		socket.off('trip:members:error');

		socket.emit('trip:members:get', { userIds: memberIds });
		console.log('📡 Emitted trip:members:get', memberIds);

		socket.on('trip:members:data', (users: User[]) => {
			console.log('✅ Received trip:members:data', users);
			resolve(users);
		});

		socket.on('trip:members:error', (error: { message: string }) => {
			console.error('❌ Received trip:members:error', error);
			reject(rejectWithValue(error.message));
		});
	});
});

export const fetchTripViaSocket = createAsyncThunk<Trip, string>('trip/fetchViaSocket', async (tripId, { rejectWithValue, dispatch }) => {
	return new Promise((resolve, reject) => {
		const socket = getSocket();
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		socket.emit('trip:get', { tripId });
		console.log('📡 Emitted trip:get', tripId);

		socket.once('trip:data', async (tripData: Trip) => {
			console.log('✅ Received trip:data', tripData);
			await dispatch(fetchTripMembersViaSocket(tripData.members || []));
			await dispatch(fetchMessages(tripData._id));
			resolve(tripData);
		});

		socket.once('trip:error', (error: { message: string }) => {
			console.error('❌ Received trip:error', error);
			reject(rejectWithValue(error.message));
		});
	});
});

// ⚡️ NEW: createUser thunk
export const createUser = createAsyncThunk<void, any>('app/createUser', async (newUser, { rejectWithValue }) => {
	try {
		await createUserApi(newUser);
	} catch (err: any) {
		return rejectWithValue(err.message);
	}
});

const initialState: AppState = {
	users: [],
	activeUser: '',
	trip: { _id: '', name: '', startDate: '', endDate: '', description: '', members: [] },
};

const appSlice = createSlice({
	name: 'app',
	initialState,
	reducers: {
		setActiveUser(state, action: PayloadAction<string>) {
			state.activeUser = action.payload;
		},
		setTrip(state, action: PayloadAction<Trip>) {
			state.trip = action.payload;
		},
		userAdded(state, action: PayloadAction<User>) {
			state.users.push(action.payload);
		},
		setUsers(state, action: PayloadAction<User[]>) {
			state.users = action.payload;
		},
	},
	extraReducers: (builder) => {
		builder
			.addCase(fetchUsers.fulfilled, (state, { payload }) => {
				state.users = payload;
			})
			.addCase(fetchTripMembersViaSocket.fulfilled, (state, { payload }) => {
				console.log('🔁 Reducer received trip members:', payload);
				state.users = payload;
				if (state.users.length > 0) state.activeUser = state.users[0]._id;
			});
		builder.addCase(fetchTripViaSocket.fulfilled, (state, action: PayloadAction<Trip>) => {
			state.trip = action.payload;
		});
	},
});

export const { setActiveUser, setTrip, userAdded, setUsers } = appSlice.actions;
export default appSlice.reducer;
