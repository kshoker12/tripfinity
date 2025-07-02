// src/store/slices/appSlice.ts
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { AppState, Trip, User } from '~/types/appTypes';
import { fetchUsers as fetchUsersApi, createUser as createUserApi } from '~/api/users';
import { fetchMessages } from './chatSlice';
import { setLoading } from './gallerySlice';
import { socketManager } from '~/lib/socket';
import { fetchItineraryDays, initItineraryDays } from './itinerariesSlice';
import { fetchBudgetData } from './budgetSlice';
import { fetchDocumentDrawerData } from './documentSlice';
import type { AppDispatch } from '../store';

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
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		socket.emit('user:create', userData);
		console.log('sent emit');

		socket.once('user:create:success', (data) => resolve(data));
		socket.once('user:create:error', (error) => reject(rejectWithValue(error)));
	});
});

export const fetchTripMembersViaSocket = createAsyncThunk<User[], string[]>('app/fetchTripMembersViaSocket', async (memberIds, { rejectWithValue }) => {
	return await new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));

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

export const editTripDetailsViaSocket = createAsyncThunk<string, Trip>('app/updateTripDetailsViaSocket', async (tripData, { rejectWithValue }) => {
	return await new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		socket.emit('trip:details:edit', tripData);
		console.log('📡 Emitted trip:deatils:edit', tripData);

		socket.on('trip:details:success', (status: string) => {
			console.log('✅ Received trip:details:edit', status);
			resolve(status);
		});

		socket.on('trip:details:error', (error: { message: string }) => {
			console.error('❌ Received trip:details:error', error);
			reject(rejectWithValue(error.message));
		});
	});
});

// TODO: Change this so that we instead are joining the room
export const joinRoomAndReturnTripViaSocket = createAsyncThunk<{ userId: string; tripData: Trip }, { userId: string; tripId: string }, { dispatch: AppDispatch }>('trip/fetchViaSocket', async (joinInfo, { rejectWithValue, dispatch }) => {
	return await new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		const { userId } = joinInfo;

		socket.emit('trip:joinRoom', joinInfo);

		socket.once('trip:joinRoom:success', async (tripData: Trip) => {
			console.log('✅ Received trip:joinRoom', tripData);
			// await ;
			await Promise.all([dispatch(fetchMessages(tripData._id)), dispatch(fetchItineraryDays(tripData._id)), dispatch(fetchBudgetData()), dispatch(fetchDocumentDrawerData()), dispatch(fetchTripMembersViaSocket(tripData.members || []))]);
			resolve({ userId, tripData });
		});

		socket.once('trip:joinRoom:error', (error: { message: string }) => {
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
	activeUser: '686089783531d8f5c637e57a',
	trip: null,
	loadStatus: 'idle',
	loadStatusMessage: null,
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
		clearTrip(state) {
			state.trip = null;
			state.users = [];
			state.loadStatus = 'idle';
			state.loadStatusMessage = null;
		},
		setLoadStatus(state, action: PayloadAction<'idle' | 'loading' | 'error'>) {
			state.loadStatus = action.payload;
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
			})
			.addCase(joinRoomAndReturnTripViaSocket.fulfilled, (state, { payload }) => {
				state.trip = payload.tripData;
				state.loadStatus = 'loaded';
			})
			.addCase(joinRoomAndReturnTripViaSocket.pending, (state) => {
				state.loadStatus = 'loading';
			});
	},
});

export const { setActiveUser, setTrip, userAdded, setUsers, clearTrip, setLoadStatus } = appSlice.actions;
export default appSlice.reducer;
