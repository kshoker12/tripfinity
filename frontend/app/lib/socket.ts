// src/lib/socketManager.ts
import { Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function setSocket(io: Socket) {
	socket = io;
}

export function getSocket(): Socket | null {
	return socket;
}
