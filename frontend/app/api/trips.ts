import type { Trip } from '~/types/appTypes'; // Assuming you have a Trip type defined
const BASE_URI = import.meta.env.VITE_APP_URL as string;

export async function fetchTrips(): Promise<Trip[]> {
	const res = await fetch(`${BASE_URI}/trips`);
	if (!res.ok) {
		throw new Error('Failed to fetch trips');
	}
	return res.json();
}

export async function createTrip(newTrip: Partial<Trip>): Promise<Trip> {
	const res = await fetch(`${BASE_URI}/trips`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify(newTrip),
	});

	if (!res.ok) {
		const error = await res.text();
		throw new Error(`Failed to create trip: ${error}`);
	}

	const json = await res.json();
	return json.trip;
}

export async function deleteTrip(tripId: string): Promise<void> {
	const res = await fetch(`${BASE_URI}/trips/${tripId}`, {
		method: 'DELETE',
	});

	if (!res.ok) {
		const error = await res.text();
		throw new Error(`Failed to delete trip: ${error}`);
	}
}
