import { createListenerMiddleware } from '@reduxjs/toolkit';
import { fetchTripMembersViaSocket, joinRoomAndReturnTripViaSocket, setTrip, userAdded } from './slices/appSlice';
import { socketManager } from '~/lib/socket';
import { sendMessage, updateMessage } from './slices/chatSlice';
import type { Trip } from '~/types/appTypes';
import type { ItineraryDay } from '~/types/itinerariesTypes';
import { addActivity, removeActivity, setItineraryDays, updateActivity } from './slices/itinerariesSlice';
import { addGroupPurchase, addTransaction } from './slices/budgetSlice';
import { addCode, addDocument, removeCode, removeDocument } from './slices/documentSlice';

let currentTripId: string | null = null;

export const listenerMiddleware = createListenerMiddleware();

listenerMiddleware.startListening({
	actionCreator: joinRoomAndReturnTripViaSocket.fulfilled,
	effect: async (action, { dispatch }) => {
		const tripId = action.payload.tripData._id;
		const userId = action.payload.userId;

		if (currentTripId === tripId) return;

		const socketUrl = import.meta.env.VITE_SOCKET_URL!;
		console.log('🛰️ [Middleware] socketUrl =', socketUrl);

		if (currentTripId) {
			socketManager.emit('trip:leaveRoom', { userId, tripId });
		}

		currentTripId = tripId;

		socketManager.on('trip:updateDetails:updated', (updatedTrip: Trip) => {
			dispatch(setTrip(updatedTrip));
		});

		socketManager.on('trip:details:edited', (tripData) => {
			console.log('Trip details edited:', tripData);
			dispatch(setTrip(tripData));
			dispatch(fetchTripMembersViaSocket(tripData.members || []));
		});	

		// Listen to real-time user updates
		socketManager.on('user:added', (newUser) => {
			dispatch(userAdded(newUser));
		});

		socketManager.on('chat:sendable:created', (message) => {
			console.log('received message');
			dispatch(sendMessage(message));
		});

		socketManager.on('itinerary:days:created', (days: ItineraryDay[]) => {
			console.log('Initialized trip');
			dispatch(setItineraryDays(days));
		});

		// Optional listeners — your thunk can listen too
		socketManager.on('user:create:success', (user) => {
			console.log('🟢 [Socket] User created:', user);
		});

		socketManager.on('chat:sendable:updated', (sendable) => {
			console.log('recieved sendable update');
			dispatch(updateMessage(sendable));
		});

		socketManager.on('itinerary:activity:added', ({ dayId, activity }) => {
			dispatch(addActivity({ dayId, activity }));
		});

		socketManager.on('itinerary:activity:deleted', ({ dayId, activityId }) => {
			dispatch(removeActivity({ dayId, activityId }));
		});

		socketManager.on('itinerary:activity:updated', ({ dayId, activity }) => {
			dispatch(updateActivity({ dayId, activity }));
		});

		socketManager.on('budget:group:added', (groupExpense) => {
			dispatch(addGroupPurchase(groupExpense));
		});

		socketManager.on('budget:transactions:added', (transaction) => {
			dispatch(addTransaction(transaction));
		});

		socketManager.on('document:added', (document) => {
			dispatch(addDocument(document));
		});

		socketManager.on('document:code:added', (code) => {
			dispatch(addCode(code));
		});

		socketManager.on('document:deleted', (documentId) => {
			dispatch(removeDocument(documentId));
		});

		socketManager.on('document:code:deleted', (codeId) => {
			dispatch(removeCode(codeId));
		});

		socketManager.on('user:create:error', (err) => {
			console.error('🔴 [Socket] User creation error:', err);
		});
	},
});
