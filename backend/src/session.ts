import { Socket, Server as SocketIOServer } from "socket.io";
import { tripSocketControllers } from "./controllers/controllers";

export default class TripUserRoomSession {
    public readonly sessionInfo: Record<string, any>;
    private readonly server: SocketIOServer;
    private readonly sockets: Map<string, Socket>;

    public constructor(
        userId: string,
        tripId: string,
        roomName: string,
        server: SocketIOServer,
        socket: Socket
    ) {
        this.server = server;
        this.sessionInfo = { userId, tripId, roomName };
        this.sockets = new Map();
        this.sockets.set(socket.id, socket);
        this.registerListeners(socket);
    }

    private registerListeners(socket: Socket) {
        for (const socketController of tripSocketControllers) {
            if (!socketController.trip) continue;
            for (const [eventName, listener] of Object.entries(
                socketController.trip
            )) {
                socket.on(eventName, (...args) =>
                    listener(this.sessionInfo, this.server, socket, ...args)
                );
            }
        }
    }

    private deregisterListeners(socket: Socket) {
        socket.removeAllListeners();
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

    public get socketsCount() {
        return this.sockets.size;
    }

    public get hasActiveSockets() {
        return this.socketsCount > 0;
    }
}
