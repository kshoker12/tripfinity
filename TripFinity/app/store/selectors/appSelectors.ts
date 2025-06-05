import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectAppState = (state: RootState) => state.app;

/** export const selectVar = createSelector(selectAppState, (appState) => appState.var); */
export const selectModalState = createSelector(selectAppState, (appState) => appState.modalState);

export const selectUsers = createSelector(selectAppState, (appState) => appState.users);

export const selectActiveUser = createSelector(selectAppState, (appState) => appState.activeUser);
