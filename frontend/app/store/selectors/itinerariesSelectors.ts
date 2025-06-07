import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectItinerariesState = (state: RootState) => state.itineraries;

/** export const selectVar = createSelector(selectItinerariesState, (appState) => appState.var); */
