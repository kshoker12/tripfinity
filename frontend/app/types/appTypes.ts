export interface AppState {
	users: User[];
	activeUser: string;
	trip: Trip | null;
	loadStatus: "loaded" | "idle" | "loading" | "error";
	loadStatusMessage: string | null;
}

export interface Trip {
	_id: string; // or Types.ObjectId if used server-side
	name: string;
	startDate: string;
	endDate: string;
	description: string;
	members: string[]; // array of user IDs
	photo?: string;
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
