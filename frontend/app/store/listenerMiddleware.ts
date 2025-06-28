// src/store/listenerMiddleware.ts
import { createListenerMiddleware } from '@reduxjs/toolkit';
import { io, Socket } from 'socket.io-client';
import { setTrip, userAdded } from './slices/appSlice';

let socket: Socket | null = null;
let currentTripId: string | null = null;

export const listenerMiddleware = createListenerMiddleware();

listenerMiddleware.startListening({
	actionCreator: setTrip,
	effect: async (action, listenerApi) => {
		console.log('🔔 [Middleware] setTrip fired for', action.payload.id);
		const tripId = action.payload.id;
		if (currentTripId === tripId) return;
		const socketUrl = import.meta.env.VITE_SOCKET_URL!;
		console.log('🛰️ [Middleware] socketUrl =', socketUrl);

		// If we already have a socket for a previous trip, leave its room and disconnect
		if (socket) {
			if (currentTripId) {
				socket.emit('leaveTrip', currentTripId);
			}
			socket.disconnect();
		}

		// Remember the new trip
		currentTripId = tripId;

		// Create/connect a new socket
		socket = io(socketUrl, { transports: ['websocket'] });

		// Once connected, join the trip room
		socket.on('connect', () => {
			console.log(`🛰️ [Middleware] connected to socket as ${socket!.id}`);
			socket!.emit('joinTrip', tripId);
		});

		// And listen for new users added in this trip
		socket.on('user:added', (newUser) => {
			listenerApi.dispatch(userAdded(newUser));
		});
	},
});
