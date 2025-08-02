import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectUserState = (state: RootState) => state.user;

export const selectUserProfile = createSelector(selectUserState, (userState) => userState.user);
export const selectAuthStatus = createSelector(selectUserState, (userState) => userState.authStatus);
export const selectIsLoadingProfile = createSelector(selectUserState, (userState) => userState.isLoadingProfile);
