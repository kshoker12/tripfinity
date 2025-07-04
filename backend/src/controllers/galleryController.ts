import mongoose from "mongoose";
import GalleryImage from "../models/Gallery/GalleryImage";
import type { SocketController } from "./controllers";
import { Server as SocketIOServer, Socket } from "socket.io";

const galleryController: SocketController = {
    general: {

    }, 
    trip: {
        "gallery:images:get": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback
        ) => {
            try {
                const galleryImages = await GalleryImage.find({
                    trip_id: sessionInfo.tripId
                });
                callback!({data: galleryImages});
            } catch (error) {
                console.error("❌ Error fetching gallery images:", error);
                callback!({error: `Failed to fetch gallery images: ${(error as Error).message}`})
            }
        },
        "gallery:images:delete": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            imageIds
        ) => {
            try {
                await GalleryImage.deleteMany({
                    _id: { $in: imageIds.map((id: string) => new mongoose.Types.ObjectId(id)) }
                });
                io.to(sessionInfo.roomName).emit('gallery:images:deleted', imageIds);
                callback!({data: 'success'});
            } catch (error) {
                console.error("❌ Error deleting gallery images:", error);
                callback!({error: `Failed to deleting gallery images: ${(error as Error).message}`})
            }
        },
        "gallery:images:add": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback,
            imagesData
        ) => {
            try {
                const galleryImages = await GalleryImage.insertMany(imagesData);
                io.to(sessionInfo.roomName).emit('gallery:images:added', galleryImages);
                callback!({data: 'success'});
            } catch (error) {
                console.error("❌ Error adding gallery images:", error);
                callback!({error: `Failed to adding gallery images: ${(error as Error).message}`})
            }
        }
    }
}

export default galleryController;