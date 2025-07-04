import type { Optional } from "~/utils/types";
import type { User } from "./userTypes";

export enum TripLoadStatus {
	none = "none",
	loading = "loading",
	initialized = "initialized",
	error = "error"
}

export interface AppState {
	trip: Optional<Trip>;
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

export type TemplateTrip = Omit<Trip, '_id'>;
