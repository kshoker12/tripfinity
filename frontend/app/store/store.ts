import { configureStore } from '@reduxjs/toolkit';
import { enableMapSet } from 'immer';
import app from './slices/appSlice';
import chat from './slices/chatSlice';
import budget from './slices/budgetSlice';
import map from './slices/mapSlice';
import document from './slices/documentSlice';
import gallery from './slices/gallerySlice';
import itineraries from './slices/itinerariesSlice';
import { listenerMiddleware } from './listenerMiddleware';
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
	middleware: (getDefault) => getDefault().prepend(listenerMiddleware.middleware),
});

/** Root state of the application which can be used in selectors to access data in store */
export type RootState = ReturnType<typeof store.getState>;

/** Dispatch function which carries out actions to modify data in store */
export type AppDispatch = typeof store.dispatch;
