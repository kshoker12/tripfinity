import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

export const selectChatState = (state: RootState) => state.chat;

export const selectChatName = createSelector(selectChatState, (appState) => appState.chatName);

export const selectMessages = createSelector(selectChatState, (appState) => appState.messages);

export const selectPinnedChat = createSelector(selectChatState, (appState) => appState.pinnedChat);
/** export const selectVar = createSelector(selectChatState, (appState) => appState.var); */
