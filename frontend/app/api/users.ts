import type { User } from "~/types/userTypes";
import api from "~/api/axios";

export async function createUser(user: any) {
	try {
		const res = await api.post('/users', user);
		return res.data;
	} catch (error) {
		throw new Error(`Failed to create user: ${error}`);
	}
}

export async function searchUsers(query: string): Promise<User[]> {
	try {
		const res = await api.get(`/users/search?q=${encodeURIComponent(query)}`);
		return res.data;
	} catch (error) {
		throw new Error("Failed to search users");
	}
}
