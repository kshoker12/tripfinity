import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectAuthState = (state: RootState) => state.auth;

export const selectUser = createSelector(selectAuthState, (authState) => authState.user);
export const selectIsLoading = createSelector(selectAuthState, (authState) => authState.isLoading);