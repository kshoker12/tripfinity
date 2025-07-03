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
            _,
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
                socket.emit("documents:data:success", { codes, documents });
            } catch (error: unknown) {
                console.error("❌ Error fetching codes/documents:", error);
                socket.emit("documents:data:error", {
                    message: "Failed to fetch",
                });
            }
        },
        "document:code:add": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            _,
            codeData
        ) => {
            try {
                const code = await new Code(codeData).save();
                if (code.type === "personal") {
                    socket.emit("document:code:add:success", code);
                } else {
                    io.to(`trip-${sessionInfo.tripId}`).emit(
                        "document:code:added",
                        code
                    );
                    socket.emit("document:code:add:success", "success");
                }
            } catch (error: unknown) {
                console.error("❌ Error adding code:", error);
                socket.emit("document:code:add:error", {
                    message: "Failed to add code",
                });
            }
        },
        "document:code:delete": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            _,
            { codeId, type }
        ) => {
            try {
                await Code.findByIdAndDelete(codeId);
                if (type === "personal") {
                    socket.emit("document:code:delete:success", codeId);
                } else {
                    io.to(`trip-${sessionInfo.tripId}`).emit(
                        "document:code:deleted",
                        codeId
                    );
                    socket.emit("document:code:delete:success", "success");
                }
            } catch (err) {
                console.error("❌ Error deleting code:", err);
                socket.emit("document:code:delete:error", {
                    message: "Failed to delete code",
                });
            }
        },
        "document:add": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            _,
            documentData
        ) => {
            try {
                const doc = await new Document(documentData).save();
                if (doc.kind === "personal") {
                    socket.emit("document:add:success", doc);
                } else {
                    io.to(`trip-${sessionInfo.tripId}`).emit(
                        "document:added",
                        doc
                    );
                    socket.emit("document:add:success", "success");
                }
            } catch (err) {
                console.error("❌ Error adding document:", err);
                socket.emit("document:add:error", {
                    message: "Failed to add document",
                });
            }
        },
        "document:delete": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            _,
            { documentId, type }
        ) => {
            try {
                await Document.findByIdAndDelete(documentId);
                if (type === "personal") {
                    socket.emit("document:delete:success", documentId);
                } else {
                    io.to(`trip-${sessionInfo.tripId}`).emit(
                        "document:deleted",
                        documentId
                    );
                    socket.emit("document:delete:success", "success");
                }
            } catch (err) {
                console.error("❌ Error deleting document:", err);
                socket.emit("document:delete:error", {
                    message: "Failed to delete document",
                });
            }
        },
    },
};

export default documentController;
