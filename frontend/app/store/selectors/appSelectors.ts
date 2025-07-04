import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectAppState = (state: RootState) => state.app;

export const selectTrip = createSelector(selectAppState, (appState) => appState.trip);
export const selectTripLoadStatus = createSelector(selectAppState, (appState) => appState.tripLoadStatus);
