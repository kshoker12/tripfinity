import type { ListenerEffectAPI } from "@reduxjs/toolkit";
import type { Socket } from "socket.io-client";
import type { AppState, Trip } from "~/types/appTypes";
import type { AppDispatch, RootState } from "../store";
import mapController from "./mapController";
import budgetController from "./budgetController";
import tripController from "./tripController";
import chatController from "./chatController";
import documentController from "./documentController";
import galleryController from "./galleryController";
import itineraryController from "./itineraryController";

export type InitializationHandler = (
    trip: Trip,
    socket: Socket,
    listenerApi: ListenerEffectAPI<RootState, AppDispatch, unknown>
) => Promise<void>;

export type SocketEventListener = (
    trip: Trip,
    socket: Socket,
    listenerApi: ListenerEffectAPI<RootState, AppDispatch, unknown>,
    ...args: any[]
) => void;

export type SocketController = {
    initializations?: InitializationHandler[],
    listeners?: Record<string, SocketEventListener>,
};

export default [
    tripController,
    budgetController,
    chatController,
    documentController,
    galleryController,
    itineraryController,
    mapController,
];
