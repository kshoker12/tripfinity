import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { TripLoadStatus } from '~/types/appTypes';
import type { AppState, Trip } from '~/types/appTypes';
import socketManager from '~/lib/socket';
import socketControllers from '../controllers/controllers';
import { fetchBudgetData } from './budgetSlice';

export type TripRoomJoinInfo = {
	tripId: string;
};

const initialState: AppState = {
	trip: null,
	tripLoadStatus: {
		name: TripLoadStatus.none,
		errorMessage: null,
	},
};

export const joinTripRoom = createAsyncThunk<Trip, TripRoomJoinInfo>(
	"app/joinTripRoom",
	async (joinInfo, { dispatch }) => {
		// TODO: validate incoming trip object
		const trip = await socketManager.emitWithCallback<Trip>("trip:joinRoom", 15, joinInfo);
		
		// Fetch budget data as part of the trip loading process to prevent flashing
		await dispatch(fetchBudgetData());
		
		return trip;
	}
);

export const leaveTripRoom = createAsyncThunk("app/leaveTripRoom", async () => {
	// TODO: technically this action isn't asynchronous
	for (const socketController of socketControllers) {
		for (const [eventName] of Object.entries(socketController.listeners ?? {})) {
			if (socketManager.socket.listeners(eventName).length > 0) {
				socketManager.off(eventName);
			}
		}
	}
	socketManager.emit("trip:leaveRoom");
});

export const editTripDetails = createAsyncThunk<void, Trip>('app/updateTripDetails', async (tripData) => {
	// TODO: validate incoming trip object
	return await socketManager.emitWithCallback("trip:details:edit", 15, tripData);
});

const appSlice = createSlice({
	name: 'app',
	initialState,
	reducers: {
		initializeTrip(state, { payload: trip }: PayloadAction<Trip>) {
			state.trip = trip;
			state.tripLoadStatus = {
				name: TripLoadStatus.initialized,
				errorMessage: null,
			};
		},
		setTrip(state, { payload: trip }: PayloadAction<Trip>) {
			state.trip = trip;
		},
		clearTrip(state) {
			state.trip = null;
			state.tripLoadStatus = {
				name: TripLoadStatus.none,
				errorMessage: null,
			};
		}
	},
	extraReducers: (builder) => {
		builder.addCase(joinTripRoom.pending, (state) => {
			state.trip = null;
			state.tripLoadStatus = {
				name: TripLoadStatus.loading,
				errorMessage: null,
			};
		})
		.addCase(joinTripRoom.rejected, (state, { error }) => {
			state.trip = null;
			state.tripLoadStatus = {
				name: TripLoadStatus.error,
				errorMessage: error.message ?? "Failed to load trip due to unknown error."
			};
		});

		builder.addCase(editTripDetails.rejected, (state, { error }) => {
			console.error(error.message ?? "Failed to load trip due to unknown error.");
		});
	},
});

export const { initializeTrip, setTrip, clearTrip } = appSlice.actions;
export default appSlice.reducer;
