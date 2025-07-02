import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { ItineraryMode, type Activity, type ItinerariesState, type ItineraryDay } from '~/types/itinerariesTypes';
import type { Trip } from '~/types/appTypes';
import { socketManager } from '~/lib/socket';
import type { RootState } from '../store';

/** @description Itineraries variables along with the reducer functions to modify them */
const initialState: ItinerariesState = {
	days: [],
	mode: ItineraryMode.IDLE,
	currentDay: 0,
};

export const fetchItineraryDays = createAsyncThunk<ItineraryDay[], string>('itinerary/fetchDays', async (tripId, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		socket.emit('itinerary:days:get', tripId);

		socket.once('itinerary:days:data', (days: ItineraryDay[]) => {
			resolve(days);
		});

		socket.once('itinerary:days:error', (err) => {
			reject(rejectWithValue(err.message));
		});
	});
});

export const initItineraryDays = createAsyncThunk<ItineraryDay[], Trip>('itinerary/initDays', async (tripData, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		socket.emit('itinerary:initDays', { startDate: tripData.startDate, endDate: tripData.endDate });

		socket.once('itinerary:initDays:success', (days: ItineraryDay[]) => {
			resolve(days);
		});

		socket.once('itinerary:initDays:error', (err) => {
			reject(rejectWithValue(err.message));
		});
	});
});

export const initActivity = createAsyncThunk<Activity, Partial<Activity>, { state: RootState }>('itinerary/initActivity', async (activity, { rejectWithValue, getState }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		const { currentDay, days } = getState().itineraries;
		socket.emit('itinerary:activity:add', { activity, dayId: days[currentDay]._id });

		socket.once('itinerary:activity:add:error', (err) => {
			reject(rejectWithValue(err.message));
		});
	});
});

export const deleteActivity = createAsyncThunk<{ DayId: string; activityId: string }, string, { state: RootState }>('itinerary/deleteActivity', async (activityId, { rejectWithValue, getState }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		const { currentDay, days } = getState().itineraries;
		socket.emit('itinerary:activity:delete', { dayId: days[currentDay]._id, activityId });

		socket.once('itinerary:activity:delete:error', (err) => {
			reject(rejectWithValue(err.message));
		});
	});
});

const itinerariesSlice = createSlice({
	name: 'itineraries',
	initialState,
	reducers: {
		setItineraryDays: (state, action: PayloadAction<ItineraryDay[]>) => {
			state.days = action.payload;
		},
		setItineraryMode(state, action: PayloadAction<ItineraryMode>) {
			state.mode = action.payload;
		},
		addActivity: (
			state,
			action: PayloadAction<{
				dayId: string;
				activity: Activity;
			}>
		) => {
			const { dayId, activity } = action.payload;
			const day = state.days.find((day) => day._id === dayId);
			if (day !== undefined) day.activities.push(activity);
			state.mode = ItineraryMode.IDLE;
		},
		updateActivity: (
			state,
			action: PayloadAction<{
				dayId: string;
				activity: Activity;
			}>
		) => {
			const { dayId, activity } = action.payload;
			const day = state.days.find((day) => day._id === dayId);
			if (day) {
				const activityIndex = day.activities.findIndex((act) => act._id === activity._id);
				if (activityIndex !== -1) day.activities[activityIndex] = activity;
			}
		},
		setCurrentDay(state, action: PayloadAction<number>) {
			state.currentDay = action.payload;
		},
		removeActivity: (
			state,
			action: PayloadAction<{
				dayId: string;
				activityId: string;
			}>
		) => {
			const { dayId, activityId } = action.payload;
			const day = state.days.find((day) => day._id === dayId);
			if (day !== undefined) {
				day.activities = day.activities.filter((act) => act._id !== activityId);
			}
		},
	},
	extraReducers: (builder) => {
		builder.addCase(fetchItineraryDays.fulfilled, (state, action: PayloadAction<ItineraryDay[]>) => {
			state.days = action.payload;
		});
	},
});

export const { setItineraryDays, addActivity, updateActivity, removeActivity, setItineraryMode, setCurrentDay } = itinerariesSlice.actions;

export default itinerariesSlice.reducer;
