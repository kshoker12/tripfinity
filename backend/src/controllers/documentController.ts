import Code from "../models/DocumentDrawer/Code";
import Document from "../models/DocumentDrawer/Document";
import type { SocketController } from "./controllers";
import { Server as SocketIOServer, Socket } from "socket.io";

const documentController: SocketController = {
    general: {},
    trip: {
        "documents:data:get": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            userId
        ) => {
            try {
                const codes = (
                    await Code.find({ trip_id: sessionInfo.tripId })
                ).filter((code) => {
                    return (
                        (code.type === "personal" &&
                            String(code.user_id) === userId) ||
                        code.type === "shared"
                    );
                });
                const documents = (
                    await Document.find({ trip_id: sessionInfo.tripId })
                ).filter((document) => {
                    return (
                        (document.kind === "personal" &&
                            String(document.user_id) === userId) ||
                        document.kind === "shared"
                    );
                });
                callback!({data: { codes, documents }});
            } catch (error: unknown) {
                console.error("❌ Error fetching codes/documents:", error);
                callback!({ error: `Failed to fetch: ${(error as Error).message}`});
            }
        },
        "document:code:add": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            codeData
        ) => {
            try {
                const code = await new Code(codeData).save();
                if (code.type === "personal") {
                    callback!({ data: code});
                } else {
                    io.to(`trip-${sessionInfo.tripId}`).emit(
                        "document:code:added",
                        code
                    );
                    callback!({ data: 'success'});
                }
            } catch (error: unknown) {
                console.error("❌ Error adding code:", error);
                callback!({ error: `Failed to add code: ${(error as Error).message}`});
            }
        },
        "document:code:delete": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            { codeId, type }
        ) => {
            try {
                await Code.findByIdAndDelete(codeId);
                if (type === "personal") {
                    callback!({ data: codeId});
                } else {
                    io.to(`trip-${sessionInfo.tripId}`).emit(
                        "document:code:deleted",
                        codeId
                    );
                    callback!({ data: 'success'});
                }
            } catch (err) {
                console.error("❌ Error deleting code:", err);
                callback!({ error: `Failed to delete code" ${(err as Error).message}`});
            }
        },
        "document:add": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            documentData
        ) => {
            try {
                const doc = await new Document(documentData).save();
                if (doc.kind === "personal") {
                    callback!({ data: doc});
                } else {
                    io.to(`trip-${sessionInfo.tripId}`).emit(
                        "document:added",
                        doc
                    );
                    callback!({ data: 'success'});
                }
            } catch (err) {
                console.error("❌ Error adding document:", err);
                callback!({ error: `Failed to add document: ${(err as Error).message}`});
            }
        },
        "document:delete": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            { documentId, type }
        ) => {
            try {
                await Document.findByIdAndDelete(documentId);
                if (type === "personal") {
                    callback!({ data: documentId});
                } else {
                    io.to(`trip-${sessionInfo.tripId}`).emit(
                        "document:deleted",
                        documentId
                    );
                    callback!({ data: 'success'});
                }
            } catch (err) {
                console.error("❌ Error deleting document:", err);
                callback!({ error: `Failed to delete document: ${(err as Error).message}`});
            }
        },
    },
};

export default documentController;
