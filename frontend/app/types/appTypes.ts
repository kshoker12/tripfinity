export interface AppState {
	users: User[];
	activeUser: string;
	trip: Trip | null;
}

export interface Trip {
	id: string;
	name: string;
	startDate: string;
	endDate: string;
	description?: string;
	members?: string[];
}

export interface User {
	_id: string; // MongoDB ObjectId as a string
	username: string;
	firstName: string;
	lastName: string;
	email: string;
	password: string;
	photo?: string;
	friends: string[]; // Array of user ObjectIds
	trips: string[]; // Array of trip ObjectIds
}
