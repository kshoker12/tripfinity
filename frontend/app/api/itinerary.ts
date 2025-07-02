import type { Trip } from '~/types/appTypes';
const BASE_URI = import.meta.env.VITE_APP_URL as string;

export async function createItineraryDays(newTrip: Partial<Trip>): Promise<Trip> {
	const res = await fetch(`${BASE_URI}/itinerary`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			startDate: newTrip.startDate,
			endDate: newTrip.endDate,
			tripId: newTrip._id,
		}),
	});

	if (!res.ok) {
		const error = await res.text();
		throw new Error(`Failed to create trip: ${error}`);
	}

	const json = await res.json();
	return json.trip;
}
