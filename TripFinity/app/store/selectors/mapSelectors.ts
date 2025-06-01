import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectMapState = (state: RootState) => state.map;

/** export const selectVar = createSelector(selectMapState, (appState) => appState.var); */
