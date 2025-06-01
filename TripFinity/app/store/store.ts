import { configureStore } from '@reduxjs/toolkit';
import { enableMapSet } from 'immer';
import app from './slices/appSlice';
import chat from './slices/chatSlice';
import budget from './slices/chatSlice';
import map from './slices/chatSlice';
import document from './slices/chatSlice';
import gallery from './slices/chatSlice';
import itineraries from './slices/chatSlice';
/** @note Lets us use maps and sets inside store */
enableMapSet();

/**
 * @description Centralized store for all slices used in the web app
 */
export const store = configureStore({
	reducer: {
		app,
		chat,
		budget,
		map,
		document,
		gallery,
		itineraries,
	},
});

/** Root state of the application which can be used in selectors to access data in store */
export type RootState = ReturnType<typeof store.getState>;

/** Dispatch function which carries out actions to modify data in store */
export type AppDispatch = typeof store.dispatch;
