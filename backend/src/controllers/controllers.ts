import { Socket, Server as SocketIOServer } from "socket.io";
import budgetController from "./budgetController";
import chatController from "./chatController";
import documentController from "./documentController";
import galleryController from "./galleryController";
import itineraryController from "./itineraryController";
import mapController from "./mapController";
import tripController from "./tripController";
import userController from "./userController";

export type GeneralEventListener = (
    server: SocketIOServer,
    socket: Socket,
    ...args: any[]
) => void;

export type TripSessionEventListener = (
    sessionInfo: Record<string, any>,
    server: SocketIOServer,
    socket: Socket,
    ...args: any[]
) => void;

export type SocketController = {
    general?: Record<string, GeneralEventListener>,
    trip?: Record<string, TripSessionEventListener>,
};

export const generalSocketControllers = [
    userController,
    tripController
];

export const tripSocketControllers = [
    budgetController,
    chatController,
    documentController,
    galleryController,
    itineraryController,
    mapController,
];

export const allSocketControllers = [
    ...tripSocketControllers,
    ...generalSocketControllers,
];
