import type { User } from '~/types/appTypes';
const BASE_URI = import.meta.env.VITE_APP_URL as string;

export async function fetchUsers() {
	const response = await fetch(`${BASE_URI}/users`);
	return (await response.json()).users as User[];
}

export async function createUser(user: any) {
	const res = await fetch(`${BASE_URI}/users`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(user),
	});
	return res.json();
}
