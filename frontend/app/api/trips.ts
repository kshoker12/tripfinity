import type { Trip } from '~/types/appTypes';
import api from "~/api/axios"; // Assuming you have a Trip type defined

export async function fetchTrips(): Promise<Trip[]> {
	try {
		const res = await api.get('/trips');

		return res.data;
	}
	catch (err) {
		throw new Error('Failed to fetch trips');
	}
}

export async function createTrip(newTrip: Partial<Trip>): Promise<Trip> {
	try {
		const res = await api.post('/trips', newTrip);
		return res.data.trip;
	} catch (err) {
		console.log(err);
		throw new Error(`Failed to create trip: ${err}`);
	}
}

export async function deleteTrip(tripId: string): Promise<void> {
	try {
		await api.delete(`/trips/${tripId}`);
	} catch (error) {
		throw new Error(`Failed to delete trip: ${error instanceof Error ? error.message : String(error)}`);
	}
}
