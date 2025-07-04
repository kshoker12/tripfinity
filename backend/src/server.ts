import express from "express";
import { Socket, Server as SocketIOServer } from "socket.io";
import type http from "http";
import cors from "cors";
import APIRouter from "./routers/APIRouter";
import UserTripRoomSession from "./session";
import { allSocketControllers, SocketAcknowledgementResponse } from "./controllers/controllers";
import Trip from "./models/Trip";
import jwt from "jsonwebtoken";
import { AuthUserInfo } from "./utils/types";
import { Types } from "mongoose";

const port = process.env.PORT ?? 3000;
const frontendOrigin = process.env.CORS_ORIGIN ?? "*";

export default class Server {
    private app: express.Application;
    private server?: http.Server;
    private io?: SocketIOServer;

    private apiRouter!: APIRouter;

    private userTripRoomSessions: Map<string, UserTripRoomSession>;
    /** A map from the socket ID to the ID of the trip session the socket belongs to. */
    private socketTripSessionIds: Map<string, string>;

    public constructor(app: express.Application) {
        this.app = app;

        this.registerMiddleware();
        this.registerRoutes();

        this.userTripRoomSessions = new Map();
        this.socketTripSessionIds = new Map();
    }

    public async start(): Promise<void> {
        return new Promise((resolve, reject) => {
            this.server = this.app.listen(port, (error?: Error) => {
                if (error) {
                    reject(new Error(`Server could not be started: ${error.message}`));
                }
                console.log(`🚀 Server started, listening on http://localhost:${port}`);
                resolve();
            });
            console.log("CORS origin: ", frontendOrigin)
            this.io = new SocketIOServer(this.server, {
                cors: {
                    origin: frontendOrigin,
                    credentials: true,
                },
            });

            // set up socket user authentication middleware
            this.io.use(this.socketAuthMiddleware);
            // register 'connection' event listeners
            this.registerSocketConnectionEvent();
        });
    }

    public stop() {
        this.server?.closeAllConnections();
        this.io?.disconnectSockets();
    }

    private socketAuthMiddleware(socket: Socket, next: (error?: any) => void) {
        const token = socket.handshake.auth.token ??
            socket.handshake.headers.authorization?.split(' ')[1];

        if (!token) {
            return next(new Error("Authentication token is required"));
        }

        try {
            const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as string) as AuthUserInfo;
            // TODO: not sure if it is necessary but should probably validate decoded payload
            // attach user info to socket object
            socket.userInfo = decoded;
            next();
        } catch {
            next(new Error("Invalid authentication token"));
        }
    }

    // Registers middleware to process requests before passing them to request handlers
    private registerMiddleware() {
        // JSON parser must be place before raw parser because of wildcard matching done by raw parser below
        this.app.use(express.json());
        this.app.use(express.raw({ type: "application/*", limit: "10mb" }));

        // enable cors in request headers to allow cross-origin HTTP requests
        this.app.use(cors({
            origin: frontendOrigin,
            credentials: true,
        }));
    }

    // Registers all request handlers to routes
    private registerRoutes() {
        // prefix API versioning if necessary
        this.apiRouter = new APIRouter(this.app, "/api");
    }

    private registerSocketConnectionEvent() {
        // NOTE: no other objects should listen directly to the 'connection' event
        this.io!.on("connection", (socket) => {
            console.log(`⚡️ Socket connected: ${socket.id}`);

            this.configureGeneralSocketEvents(socket);

            this.configureJoinTripRoomEvent(socket);
            this.configureLeaveTripRoomEvent(socket);

            this.configureSocketDisconnectEvent(socket);
        });
    }

    private configureGeneralSocketEvents(socket: Socket) {
        for (const socketController of allSocketControllers) {
            if (!socketController.general) continue;
            for (const [eventName, listener] of Object.entries(socketController.general)) {
                socket.on(eventName, (...args) => {
                    let callback = null;
                    if (typeof args.at(-1) === "function") {
                        callback = args.pop();
                    }
                    listener(this.io!, socket, callback, ...args);
                });
            }
        }
    }

    private configureJoinTripRoomEvent(socket: Socket) {
        socket.on("trip:joinRoom", async (info, callback) => {
            const { id: userId } = socket.userInfo!;
            const { tripId } = info;

            const response: SocketAcknowledgementResponse<any> = {};
            try {
                const trip = await Trip.findOne({
                    _id: tripId,
                    members: Types.ObjectId.createFromHexString(userId)
                }).populate({
                    path: "members",
                    select: "-password"
                }).exec();
                
                if (trip) {
                    // trip exists, proceed to join room
                    response.data = trip;

                    // add prefix to distinguish trip rooms from other rooms
                    const roomName = `trip-${tripId}`;

                    socket.join(roomName);
                    console.log(`🛖 Socket '${socket.id}' joined trip room ${roomName}`);

                    // get unique user-room session id
                    const sessionId = `${userId}:${roomName}`;
                    let userRoomSession = this.userTripRoomSessions.get(sessionId);
                    if (userRoomSession) {
                        userRoomSession.addSockets(socket);
                    } else {
                        userRoomSession = new UserTripRoomSession(
                            { userId, tripId, roomName}, this.io!, socket
                        );
                        this.userTripRoomSessions.set(sessionId, userRoomSession);
                    }
                    this.socketTripSessionIds.set(socket.id, sessionId);

                    this.logTripRoomSessions();
                } else {
                    response.error = "No such trip exists.";
                }
            } catch (error) {
                console.error(`Failed to fetch trip with ID ${tripId}`, error);
                response.error = `Failed to fetch trip with ID ${tripId}.`;
            }            
            callback(response);
        });
    }

    private configureLeaveTripRoomEvent(socket: Socket) {
        socket.on("trip:leaveRoom", () => {
            const socketTripSessionId = this.socketTripSessionIds.get(socket.id);
            if (!socketTripSessionId) return;

            const userTripRoomSession = this.userTripRoomSessions.get(socketTripSessionId)!;
            // removing socket from trip room session, deregistering all trip event listeners
            userTripRoomSession.removeSockets(socket);
            // leave room
            const roomName = userTripRoomSession.sessionInfo.roomName;
            socket.leave(roomName);
            console.log(`🚪 Socket '${socket.id}' left trip room ${roomName}`);

            if (!userTripRoomSession.hasActiveSockets) {
                // no active sockets in the user trip room session, ƒree resources
                this.userTripRoomSessions.delete(socketTripSessionId);
                // remove mapping from socket ID to user trip room session ID
                this.socketTripSessionIds.delete(socket.id);
            }

            this.logTripRoomSessions();
        });
    }

    private configureSocketDisconnectEvent(socket: Socket) {
        socket.on("disconnect", (reason) => {
            console.log(`🔌 Socket '${socket.id}' disconnected, reason:`, reason);

            const sessionId = this.socketTripSessionIds.get(socket.id);
            if (sessionId) {
                const tripSession = this.userTripRoomSessions.get(sessionId)!;
                tripSession.removeSockets(socket);
                if (!tripSession.hasActiveSockets) {
                    this.userTripRoomSessions.delete(sessionId);
                }
                this.socketTripSessionIds.delete(socket.id);
            }

            this.logTripRoomSessions();
        });
    }

    private logTripRoomSessions() {
        console.log("—".repeat(20));
        console.log(`🏡 Trip Room Sessions: ${this.userTripRoomSessions.size}`);
        for (const [sessionId, session] of this.userTripRoomSessions.entries()) {
            console.log(`• Trip Session ID '${sessionId}':`, session.sessionInfo);
            console.log(`  Active sockets: ${session.socketsCount}`);
        }
        console.log("—".repeat(20));
    }
}
