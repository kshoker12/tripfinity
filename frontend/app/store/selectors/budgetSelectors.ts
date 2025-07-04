import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectBudgetState = (state: RootState) => state.budget;
// Budget

export const selectGroupPurchases = (state: RootState) => state.budget.groupPurchases;
export const selectTransactions = (state: RootState) => state.budget.transactions;
export const selectCalculatedPaymentsOwed = (state: RootState) => state.budget.calculatedPaymentsOwed;
