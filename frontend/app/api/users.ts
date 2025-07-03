import type { User } from '~/types/appTypes';
const BASE_URI = import.meta.env.VITE_APP_URL as string;

export async function createUser(user: any) {
	const res = await fetch(`${BASE_URI}/users`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(user),
	});
	return res.json();
}

export async function searchUsers(query: string): Promise<User[]> {
	const res = await fetch(`${BASE_URI}/users/search?q=${encodeURIComponent(query)}`);
	if (!res.ok) throw new Error("Failed to search users");
	return res.json();
}
