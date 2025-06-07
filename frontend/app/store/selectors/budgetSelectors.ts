import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectBudgetState = (state: RootState) => state.budget;

/** export const selectVar = createSelector(selectBudgetState, (appState) => appState.var); */
