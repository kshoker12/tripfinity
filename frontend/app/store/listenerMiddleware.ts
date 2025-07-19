import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';
import socketManager from '~/lib/socket';
import { initializeTrip, joinTripRoom } from './slices/appSlice';
import socketControllers, { type InitializationHandler } from './controllers/controllers';
import type { AppDispatch, RootState } from './store';
import { debugLog } from '~/utils/helpers';
import {fetchUserProfile, getAccessToken, login, signUp} from './slices/userSlice';

export const listenerMiddleware = createListenerMiddleware();

listenerMiddleware.startListening.withTypes<RootState, AppDispatch>()({
	actionCreator: joinTripRoom.fulfilled,
	effect: async ({ payload: trip }, listenerApi) => {
		debugLog('🔔 [Middleware] Joined trip', trip._id);

		const initializationPromises: ReturnType<InitializationHandler>[] = [];

		for (const socketController of socketControllers) {
			// register socket event listeners
			for (const [eventName, listener] of Object.entries(socketController.listeners ?? {})) {
				if (socketManager.socket.listeners(eventName).length === 0) {
					socketManager.on(
						eventName,
						(...args: any[]) => listener(trip, socketManager.socket, listenerApi, ...args)
					);	
				}
			}
			// prepare initialization promises
			for (const handler of socketController.initializations ?? []) {
				initializationPromises.push(
					handler(trip, socketManager.socket, listenerApi)
				);
			}
		}

		// initialization (e.g. initial state fetch)
		try {
			await Promise.allSettled(initializationPromises);
			
			// end of initialization stage
			listenerApi.dispatch(initializeTrip(trip));
		} catch (error) {
			// TODO: dispatch action to update error state
		}
	}
});

listenerMiddleware.startListening({
	matcher: isAnyOf(login.fulfilled, signUp.fulfilled, getAccessToken.fulfilled),
	effect: async (action, { dispatch }) => {
		dispatch(fetchUserProfile());
		socketManager.connect();
	}
});
