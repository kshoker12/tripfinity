import { Socket, Server as SocketIOServer } from 'socket.io';
import budgetController from './budgetController';
import chatController from './chatController';
import documentController from './documentController';
import galleryController from './galleryController';
import itineraryController from './itineraryController';
import mapController from './mapController';
import tripController from './tripController';
import userController from './userController';
import { auditSocketController } from './auditController';
import { UserTripRoomSessionInfo } from '../session';

export type SocketAcknowledgementResponse<T> = {
	data?: T; // this is non-nullable when error is undefined
	error?: string;
};

export type GeneralEventListener = (
	server: SocketIOServer,
	socket: Socket,
	callback: (<T>(response: SocketAcknowledgementResponse<T>) => void) | null,
	...args: any[]
) => void;

export type TripSessionEventListener = (
	sessionInfo: UserTripRoomSessionInfo,
	server: SocketIOServer,
	socket: Socket,
	callback: (<T>(response: SocketAcknowledgementResponse<T>) => void) | null,
	...args: any[]
) => void;

export type SocketController = {
	general?: Record<string, GeneralEventListener>;
	trip?: Record<string, TripSessionEventListener>;
};

export const allSocketControllers = [
	userController,
	tripController,
	budgetController,
	chatController,
	documentController,
	galleryController,
	itineraryController,
	mapController,
	auditSocketController,
];
