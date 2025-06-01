import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectChatState = (state: RootState) => state.chat;

/** export const selectVar = createSelector(selectChatState, (appState) => appState.var); */
