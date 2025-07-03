import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { TripLoadStatus } from '~/types/appTypes';
import type { AppState, Trip } from '~/types/appTypes';
import { socketManager } from '~/lib/socket';

export type TripRoomJoinInfo = {
	tripId: string;
	userId: string;
};

const initialState: AppState = {
	trip: null,
	activeUserId: "686089783531d8f5c637e57e",
	tripLoadStatus: {
		name: TripLoadStatus.none,
		errorMessage: null,
	},
};

export const joinTripRoom = createAsyncThunk<Trip, TripRoomJoinInfo>(
	"app/joinTripRoom",
	async (joinInfo) => {
		// TODO: validate incoming trip object
		return await socketManager.emitWithAcknowledgement<Trip>("trip:joinRoom", 15, joinInfo);
	}
);

export const editTripDetails = createAsyncThunk<void, Trip>(
	'app/updateTripDetails',
	async (tripData) => {
		// TODO: validate incoming trip object
		return await socketManager.emitWithAcknowledgement("trip:details:edit", 15, tripData);
	}
);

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
		},
		setActiveUserId(state, action: PayloadAction<string>) {
			state.activeUserId = action.payload;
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

export const { initializeTrip, setTrip, clearTrip, setActiveUserId } = appSlice.actions;
export default appSlice.reducer;
