import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { ItineraryMode, type Activity, type ItinerariesState, type ItineraryDay } from '~/types/itinerariesTypes';
import type { Trip } from '~/types/appTypes';
import socketManager from '~/lib/socket';
import type { RootState } from '../store';
import { isToday } from '~/utils/helpers';

/** @description Itineraries variables along with the reducer functions to modify them */
const initialState: ItinerariesState = {
	days: [],
	mode: ItineraryMode.IDLE,
	currentDay: 0,
	editingActivity: null,
};

export const fetchItineraryDays = createAsyncThunk<
	ItineraryDay[], 
	void
>('itinerary/fetchDays', async () => {
	return await socketManager.emitWithCallback('itinerary:days:get', 15);
});

export const initItineraryDays = createAsyncThunk<
	ItineraryDay[], 
	Trip
>('itinerary/initDays', async (tripData, _) => {
	return await socketManager.emitWithCallback(`itinerary:initDays`, 15, { startDate: tripData.startDate, endDate: tripData.endDate })
});

export const initActivity = createAsyncThunk<
	Activity, 
	Partial<Activity>, 
	{ state: RootState }
>('itinerary/initActivity', async (activity, { getState }) => {
	const { currentDay, days } = getState().itineraries;
	return await socketManager.emitWithCallback(`itinerary:activity:add`, 15, { activity, dayId: days[currentDay]._id });
});

export const deleteActivity = createAsyncThunk<
	{ DayId: string; activityId: string }, 
	string, 
	{ state: RootState }
>('itinerary/deleteActivity', async (activityId, { getState }) => {
	const { currentDay, days } = getState().itineraries;
	return await socketManager.emitWithCallback('itinerary:activity:delete', 15, { dayId: days[currentDay]._id, activityId });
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
		setEditingActivity(state, action: PayloadAction<Activity | null>) {
			state.editingActivity = action.payload;
		},
		clearEditingActivity(state) {
			state.editingActivity = null;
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
		builder
			.addCase(fetchItineraryDays.fulfilled, (state, action: PayloadAction<ItineraryDay[]>) => {
				state.days = action.payload;
				state.currentDay = 0;
				state.days.forEach((day, index) => {
					if (isToday(day.date)) state.currentDay = index;
				});
			})
			.addCase(fetchItineraryDays.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Failed to fetch itinerary days');
			})
			.addCase(fetchItineraryDays.pending, ( state ) => {
				state.days = [];
				state.currentDay = 0;
			});
		builder
			.addCase(initItineraryDays.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Failed to initialize itinerary days');
			});
		builder 
			.addCase(initActivity.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Failed to initialize activity days');
			});
		builder
			.addCase(deleteActivity.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Failed to delete activity');
			});
	},
});

export const { setItineraryDays, addActivity, updateActivity, removeActivity, setItineraryMode, setCurrentDay, setEditingActivity, clearEditingActivity } = itinerariesSlice.actions;

export default itinerariesSlice.reducer;
