import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectMapState = (state: RootState) => state.map;

export const selectRoutes = createSelector(selectMapState, (appState) => appState.routes);
export const selectSavedPlaces = createSelector(selectMapState, (appState) => appState.savedPlaces);
export const selectRouteTags = createSelector(selectMapState, (appState) => appState.routeTags);

export const selectSidePanelMode = createSelector(selectMapState, (appState) => appState.sidePanelMode);
export const selectSelectedRoute = createSelector(selectMapState, (appState) => appState.selectedRoute);
export const selectSelectedPlace = createSelector(selectMapState, (appState) => appState.selectedPlace);

// TODO: add selector for status and error fields
