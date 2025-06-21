import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectMapState = (state: RootState) => state.map;

export const selectPlannedRoutes = createSelector(selectMapState, (appState) => appState.plannedRoutes);
export const selectedSavedPlaces = createSelector(selectMapState, (appState) => appState.savedPlaces);
export const selectRouteTags = createSelector(selectMapState, (appState) => appState.routeTags);
