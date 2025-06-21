import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { ItineraryMode, type Activity, type ItinerariesState, type ItineraryDay } from '~/types/itinerariesTypes';
import type { Trip } from '~/types/appTypes';

/** @description Itineraries variables along with the reducer functions to modify them */
const initialState: ItinerariesState = {
	days: [
		{
			date: '2025-06-25',
			activities: [],
		},
		{
			date: '2025-06-26',
			activities: [],
		},
		{
			date: '2025-06-27',
			activities: [],
		},
		{
			date: '2025-06-28',
			activities: [],
		},
		{
			date: '2025-06-29',
			activities: [],
		},
	],
	mode: ItineraryMode.IDLE,
	currentDay: 0,
};

const itinerariesSlice = createSlice({
	name: 'itineraries',
	initialState,
	reducers: {
		initItineraryDays: (state, action: PayloadAction<Trip>) => {
			const { startDate, endDate } = action.payload;
			const days: ItineraryDay[] = [];

			let cursor = new Date(startDate);
			const end = new Date(endDate);
			while (cursor <= end) {
				days.push({
					date: cursor.toISOString().slice(0, 10),
					activities: [],
				});
				cursor.setDate(cursor.getDate() + 1);
			}

			state.days = days;
		},
		setItineraryMode(state, action: PayloadAction<ItineraryMode>) {
			state.mode = action.payload;
		},
		addActivity: (
			state,
			action: PayloadAction<{
				dayIndex: number;
				activity: Activity;
			}>
		) => {
			const { dayIndex, activity } = action.payload;
			if (state.days[dayIndex]) {
				state.days[dayIndex].activities.push(activity);
				state.mode = ItineraryMode.IDLE;
			}
		},
		updateActivity: (
			state,
			action: PayloadAction<{
				dayIndex: number;
				activityId: string;
				changes: Partial<Activity>;
			}>
		) => {
			const { dayIndex, activityId, changes } = action.payload;
			const day = state.days[dayIndex];
			if (!day) return;

			const idx = day.activities.findIndex((a) => a.id === activityId);
			if (idx >= 0) {
				day.activities[idx] = { ...day.activities[idx], ...changes };
			}
		},
		setCurrentDay(state, action: PayloadAction<number>) {
			state.currentDay = action.payload;
		},
		removeActivity: (
			state,
			action: PayloadAction<{
				dayIndex: number;
				activityId: string;
			}>
		) => {
			const { dayIndex, activityId } = action.payload;
			const day = state.days[dayIndex];
			if (!day) return;

			day.activities = day.activities.filter((a) => a.id !== activityId);
		},
	},
});

export const { initItineraryDays, addActivity, updateActivity, removeActivity, setItineraryMode, setCurrentDay } = itinerariesSlice.actions;

export default itinerariesSlice.reducer;
