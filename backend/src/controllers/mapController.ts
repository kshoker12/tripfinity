import { Types } from 'mongoose';
import TripPlace from '../models/Map/TripPlace';
import TripRoute from '../models/Map/TripRoute';
import type { SocketController } from './controllers';
import { logActivityAdd, logActivityEdit, logActivityDelete } from '../utils/auditHelper';

export default {
	trip: {
		'map:getRoutes': async ({ tripId }, _, __, callback) => {
			try {
				const routes = await TripRoute.find({ trip_id: tripId }).populate('tags').exec();
				callback!({ data: routes });
			} catch (error) {
				console.error('Error fetching saved places:', error);
				callback!({ error: `Failed to get routes: ${(error as Error).message}` });
			}
		},
		'map:saveRoute': async ({ tripId, roomName, userId }, server, sender, callback, route) => {
			try {
				if (route._id) {
					// Editing existing route
					await TripRoute.findOneAndUpdate({ _id: route._id, trip_id: tripId }, route, {
						upsert: true,
						new: true,
						setDefaultsOnInsert: true,
					}).exec();
					
					await logActivityEdit(
						tripId,
						userId,
						'map',
						`route "${route.name || 'Untitled'}"`,
						{ routeId: route._id, routeName: route.name }
					);
				} else {
					// Adding new route
					const newRoute = new TripRoute({
						...route,
						trip_id: tripId,
					});
					await newRoute.save();
					
					await logActivityAdd(
						tripId,
						userId,
						'map',
						`route "${route.name || 'Untitled'}"`,
						{ routeId: newRoute._id, routeName: route.name }
					);
				}

				const routes = await TripRoute.find({ trip_id: tripId }).populate('tags').exec();
				server.in(roomName).emit('map:updateRoutes', routes);

				// notify sender that saveRoute action was successful
				callback!({ data: null });
			} catch (error) {
				console.error('Error saving route:', error);
				callback!({ error: `Failed to save route: ${(error as Error).message}` });
			}
		},
		'map:deleteRoutes': async ({ tripId, roomName, userId }, server, sender, callback, routeIds) => {
			try {
				// Get route details before deletion for audit log
				const routesToDelete = await TripRoute.find({ _id: { $in: routeIds } }).exec();
				
				await TripRoute.deleteMany({ _id: { $in: routeIds } }).exec();
				
				// Log audit for each deleted route
				for (const route of routesToDelete) {
					await logActivityDelete(
						tripId,
						userId,
						'map',
						`route "${route.name || 'Untitled'}"`,
						{ routeId: route._id, routeName: route.name }
					);
				}
				
				const routes = await TripRoute.find({ trip_id: tripId }).populate('tags').exec();
				server.in(roomName).emit('map:updateRoutes', routes);

				// notify sender the deleteRoute action was successful
				callback!({ data: null });
			} catch (error) {
				console.error('Error deleting route IDs', routeIds);
				callback!({ error: `Failed to delete routes: ${(error as Error).message}` });
			}
		},
		'map:getSavedPlaces': async ({ tripId }, _, __, callback) => {
			try {
				const savedPlaces = await TripPlace.find({ trip_id: tripId })
					.populate('tags')
					.exec();
				callback!({ data: savedPlaces });
			} catch (error) {
				console.error('Error fetching saved places:', error);
				callback!({ error: `Failed to get saved places: ${(error as Error).message}` });
			}
		},
		'map:savePlace': async ({ tripId, roomName, userId }, server, socket, callback, newPlace) => {
			try {
				const place = new TripPlace(newPlace);
				place.trip_id = new Types.ObjectId(tripId);
				await place.save();

				await logActivityAdd(
					tripId,
					userId,
					'map',
					`place "${newPlace.name || 'Untitled'}"`,
					{ placeId: place._id, placeName: newPlace.name }
				);

				const places = await TripPlace.find({ trip_id: tripId }).populate('tags').exec();
				server.in(roomName).emit('map:updateSavedPlaces', places);

				// notify sender that savePlace action was successful
				callback!({ data: null });
			} catch (error) {
				console.error('Error saving place:', error);
				callback!({ error: `Failed to save place: ${(error as Error).message}` });
			}
		},
		'map:unsavePlace': async ({ tripId, roomName, userId }, server, _, callback, place) => {
			try {
				await logActivityDelete(
					tripId,
					userId,
					'map',
					`place "${place.name || 'Untitled'}"`,
					{ placeId: place._id, placeName: place.name }
				);

				await TripPlace.findByIdAndDelete(place._id).exec();

				const places = await TripPlace.find({ trip_id: tripId }).populate('tags').exec();
				server.in(roomName).emit('map:updateSavedPlaces', places);

				// notify the sender that unsavePlace action was successful
				callback!({ data: null });
			} catch (error) {
				console.error('Error saving place:', error);
				callback!({ error: `Failed to unsave place: ${(error as Error).message}` });
			}
		},
	},
} as SocketController;
