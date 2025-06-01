export interface AppState {}

export interface Trip {
	name: string;
}

export interface User {
	firstname: string;
	lastname: string;
	email: string;
	password: string;
	trips: Trip[];
}
