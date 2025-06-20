import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectAppState = (state: RootState) => state.app;

export const selectUsers = createSelector(selectAppState, (appState) => appState.users);

export const selectActiveUser = createSelector(selectAppState, (appState) => appState.activeUser);

export const selectTrip = createSelector(selectAppState, (appState) => appState.trip);

// Budget
export const selectGroupPurchases = (state: RootState) => state.budget.groupPurchases;
export const selectTransactions = (state: RootState) => state.budget.transactions;
export const selectCalculatedPaymentsOwed = (state: RootState) => state.budget.calculatedPaymentsOwed;
