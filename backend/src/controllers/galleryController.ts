import mongoose from 'mongoose';
import GalleryImage from '../models/Gallery/GalleryImage';
import type { SocketController } from './controllers';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { logActivityAdd, logActivityDelete } from '../utils/auditHelper';

const galleryController: SocketController = {
	general: {},
	trip: {
		'gallery:images:get': async (sessionInfo, io: SocketIOServer, socket: Socket, callback) => {
			try {
				const galleryImages = await GalleryImage.find({
					trip_id: sessionInfo.tripId,
				});
				callback!({ data: galleryImages });
			} catch (error) {
				console.error('❌ Error fetching gallery images:', error);
				callback!({ error: `Failed to fetch gallery images: ${(error as Error).message}` });
			}
		},
		'gallery:images:delete': async (
			sessionInfo,
			io: SocketIOServer,
			socket: Socket,
			callback,
			imageIds
		) => {
			try {
				// Get image details before deletion for audit log
				const imagesToDelete = await GalleryImage.find({
					_id: { $in: imageIds.map((id: string) => new mongoose.Types.ObjectId(id)) },
				});
				
				await GalleryImage.deleteMany({
					_id: { $in: imageIds.map((id: string) => new mongoose.Types.ObjectId(id)) },
				});
				
				// Log audit for each deleted image
				for (const image of imagesToDelete) {
					await logActivityDelete(
						sessionInfo.tripId,
						sessionInfo.userId,
						'gallery',
						`image "${image.title || 'Untitled'}"`,
						{ imageId: image._id, fileName: image.title }
					);
				}
				
				io.to(sessionInfo.roomName).emit('gallery:images:deleted', imageIds);
				callback!({ data: 'success' });
			} catch (error) {
				console.error('❌ Error deleting gallery images:', error);
				callback!({
					error: `Failed to deleting gallery images: ${(error as Error).message}`,
				});
			}
		},
		'gallery:images:add': async (
			sessionInfo,
			io: SocketIOServer,
			socket: Socket,
			callback,
			imagesData
		) => {
			try {
				const galleryImages = await GalleryImage.insertMany(imagesData);
				
				// Log audit for each added image
				for (const image of galleryImages) {
					await logActivityAdd(
						sessionInfo.tripId,
						sessionInfo.userId,
						'gallery',
						`image "${image.title || 'Untitled'}"`,
						{ imageId: image._id, fileName: image.title }
					);
				}
				
				io.to(sessionInfo.roomName).emit('gallery:images:added', galleryImages);
				callback!({ data: 'success' });
			} catch (error) {
				console.error('❌ Error adding gallery images:', error);
				callback!({
					error: `Failed to adding gallery images: ${(error as Error).message}`,
				});
			}
		},
	},
};

export default galleryController;
