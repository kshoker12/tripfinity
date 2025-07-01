import { createListenerMiddleware } from '@reduxjs/toolkit';
import { io, Socket } from 'socket.io-client';
import { setTrip, userAdded } from './slices/appSlice';
import { setSocket } from '~/lib/socket';
import { sendMessage, updateMessage } from './slices/chatSlice';

let socket: Socket | null = null;
let currentTripId: string | null = null;

export const listenerMiddleware = createListenerMiddleware();

listenerMiddleware.startListening({
	actionCreator: setTrip,
	effect: async (action, listenerApi) => {
		console.log('🔔 [Middleware] setTrip fired for', action.payload._id);
		const tripId = action.payload._id;

		if (currentTripId === tripId) return;

		const socketUrl = import.meta.env.VITE_SOCKET_URL!;
		console.log('🛰️ [Middleware] socketUrl =', socketUrl);

		// Disconnect existing socket
		if (socket) {
			if (currentTripId) {
				socket.emit('leaveTrip', currentTripId);
			}
			socket.disconnect();
		}

		currentTripId = tripId;

		// Create and store new socket
		socket = io(socketUrl, { transports: ['websocket'] });
		setSocket(socket); // Make available globally for thunks

		socket.on('connect', () => {
			console.log(`🛰️ [Middleware] connected to socket as ${socket!.id}`);
			socket!.emit('trip:joinRoom', { userId: 'testUserId', tripId });
		});

		// Listen to real-time user updates
		socket.on('user:added', (newUser) => {
			listenerApi.dispatch(userAdded(newUser));
		});

		socket.on('chat:sendable:created', (message) => {
			console.log('received message');
			listenerApi.dispatch(sendMessage(message));
		});

		// Optional listeners — your thunk can listen too
		socket.on('user:create:success', (user) => {
			console.log('🟢 [Socket] User created:', user);
		});

		socket.on('chat:poll:voted', (poll) => {
			console.log('received message update');
			listenerApi.dispatch(updateMessage(poll));
		});

		socket.on('user:create:error', (err) => {
			console.error('🔴 [Socket] User creation error:', err);
		});
	},
});
