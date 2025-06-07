export interface AppState {
	users: User[];
	activeUser: number;
}

export interface Trip {
	name: string;
}

export interface User {
	id: number;
	firstname: string;
	lastname: string;
	email: string;
	password: string;
	trips: Trip[];
}
