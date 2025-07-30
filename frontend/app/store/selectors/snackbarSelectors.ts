import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectSnackbarState = (state: RootState) => state.snackbar;

export const selectSnackbarItemStack  =createSelector(selectSnackbarState, (snackbarState) => snackbarState.itemStack);
export const selectSnackbarItems = createSelector(selectSnackbarState, (snackbarState) => snackbarState.items);
