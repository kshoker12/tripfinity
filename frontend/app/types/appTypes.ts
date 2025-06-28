export interface AppState {
	users: User[];
	activeUser: number;
	trip: Trip | null;
}

export interface Trip {
	id: string;
	name: string;
	startDate: string;
	endDate: string;
	description?: string;
}

export interface User {
	id: number;
	firstname: string;
	lastname: string;
	email: string;
	password: string;
	trips: string[];
}
