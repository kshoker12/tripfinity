import { Socket, Server as SocketIOServer } from "socket.io";
import { allSocketControllers } from "./controllers/controllers";

export type UserTripRoomSessionInfo = {
    userId: string;
    tripId: string;
    roomName: string;
    [key: string]: any;
}

export default class UserTripRoomSession {
    private readonly _sessionInfo: UserTripRoomSessionInfo;
    private readonly server: SocketIOServer;
    private readonly sockets: Map<string, Socket>;

    public constructor(sessionInfo: UserTripRoomSessionInfo, server: SocketIOServer, socket: Socket) {
        this._sessionInfo = sessionInfo;
        this.server = server;
        this.sockets = new Map();
        this.sockets.set(socket.id, socket);
        this.registerListeners(socket);
    }

    private registerListeners(socket: Socket) {
        for (const socketController of allSocketControllers) {
            if (!socketController.trip) continue;
            for (const [eventName, listener] of Object.entries(socketController.trip)) {
                socket.on(eventName, (...args) => {
                    let callback = null;
                    if (typeof args.at(-1) === "function") {
                        callback = args.pop();
                    }
                    listener(this._sessionInfo, this.server, socket, callback, ...args);
                });
            }
        }
    }

    private deregisterListeners(socket: Socket) {
        for (const socketController of allSocketControllers) {
            if (!socketController.trip) continue;
            for (const eventName of Object.keys(socketController.trip)) {
                socket.removeAllListeners(eventName);
            }
        }
    }

    public addSockets(...sockets: Socket[]) {
        for (const socket of sockets) {
            if (!this.sockets.has(socket.id)) {
                this.sockets.set(socket.id, socket);
                this.registerListeners(socket);
            }
        }
    }

    public removeSockets(...sockets: Socket[]) {
        for (const socket of sockets) {
            if (this.sockets.has(socket.id)) {
                this.sockets.delete(socket.id);
                this.deregisterListeners(socket);
            }
        }
    }

    public get sessionInfo() {
        return this._sessionInfo;
    }

    public get socketsCount() {
        return this.sockets.size;
    }

    public get hasActiveSockets() {
        return this.socketsCount > 0;
    }
}
