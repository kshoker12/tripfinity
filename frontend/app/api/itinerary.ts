import type { Trip } from '~/types/appTypes';
import api from "~/api/axios";
const BASE_URI = import.meta.env.VITE_APP_URL as string;

export async function createItineraryDays(newTrip: Partial<Trip>): Promise<Trip> {
	try {
		const res = await api.post(BASE_URI + '/itinerary',
			{
				startDate: newTrip.startDate,
				endDate: newTrip.endDate,
				tripId: newTrip._id,
			},
			{
				headers: {
					'Content-Type': 'application/json',
				},
			});

		return res.data.trip;
	} catch (error) {
		throw new Error(`Failed to create trip: ${error}`);
	}
}
