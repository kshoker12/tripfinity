import type { Optional } from "~/utils/types";

export enum TripLoadStatus {
	none = "none",
	loading = "loading",
	initialized = "initialized",
	error = "error"
}

export interface AppState {
	trip: Optional<Trip>;
	activeUserId: string; // demo purposes only, to be removed
	tripLoadStatus: {
		name: TripLoadStatus;
		errorMessage: Optional<string>;
	};
}

export interface Trip {
	_id: string;
	name: string;
	startDate: string;
	endDate: string;
	description: string;
	members: User[];
	photo: Optional<string>;
}

export interface User {
	_id: string;				// MongoDB ObjectId as a string
	username: string;
	firstName: string;
	lastName: string;
	email: string;
	password: string;
	photo: Optional<string>;	// cover photo URI
	friends: string[];			// list of user ObjectId's
	trips: string[];			// list of trip ObjectId's
}
