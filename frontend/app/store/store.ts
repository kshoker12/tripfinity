import { configureStore } from '@reduxjs/toolkit';
import { enableMapSet } from 'immer';
import { listenerMiddleware } from './listenerMiddleware';
import app from './slices/appSlice';
import audit from './slices/auditSlice';
import budget from './slices/budgetSlice';
import chat from './slices/chatSlice';
import document from './slices/documentSlice';
import gallery from './slices/gallerySlice';
import itineraries from './slices/itinerariesSlice';
import map from './slices/mapSlice';
import snackbar from './slices/snackbarSlice';
import user from './slices/userSlice';
import modalUI from './slices/modalUISlice'

// allow using maps and sets inside store
enableMapSet();

export const store = configureStore({
	reducer: {
		user,
		app,
		audit,
		snackbar,
		chat,
		budget,
		map,
		document,
		gallery,
		itineraries,
		modalUI
	},
	middleware: (getDefault) => getDefault().prepend(listenerMiddleware.middleware),
});

/** Root state of the application which can be used in selectors to access data in store */
export type RootState = ReturnType<typeof store.getState>;

/** Dispatch function which carries out actions to modify data in store */
export type AppDispatch = typeof store.dispatch;
