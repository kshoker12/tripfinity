import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectAppState = (state: RootState) => state.app;

export const selectTrip = createSelector(selectAppState, (appState) => appState.trip);
export const selectActiveUserId = createSelector(selectAppState, (appState) => appState.activeUserId);
export const selectTripLoadStatus = createSelector(selectAppState, (appState) => appState.tripLoadStatus);

// Budget
export const selectGroupPurchases = (state: RootState) => state.budget.groupPurchases;
export const selectTransactions = (state: RootState) => state.budget.transactions;
export const selectCalculatedPaymentsOwed = (state: RootState) => state.budget.calculatedPaymentsOwed;
