import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectItinerariesState = (state: RootState) => state.itineraries;

export const selectDays = createSelector(selectItinerariesState, (appState) => appState.days);

export const selectItineraryMode = createSelector(selectItinerariesState, (appState) => appState.mode);

export const selectCurrentDay = createSelector(selectItinerariesState, (appState) => appState.currentDay);

/** export const selectVar = createSelector(selectItinerariesState, (appState) => appState.var); */
