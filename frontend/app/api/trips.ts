import type { Trip, TemplateTrip } from '~/types/appTypes';
import api from "~/api/axios"; // Assuming you have a Trip type defined

export async function createTrip(newTrip: TemplateTrip): Promise<Trip> {
	try {
		const res = await api.post('/trips', {
			...newTrip,
			members: newTrip.members.map((member) => member._id)
		});
		return res.data.trip;
	} catch (err) {
		console.log(err);
		throw new Error(`Failed to create trip: ${err}`);
	}
}

export async function deleteTrips(tripIds: string[]): Promise<void> {
	try {
		await api.delete(`/trips`, {
			data: { ids: tripIds}
		});
	} catch (error) {
		throw new Error(`Failed to delete trip: ${error instanceof Error ? error.message : String(error)}`);
	}
}
