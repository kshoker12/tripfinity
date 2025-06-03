export interface AppState {
	modalState: ModalState;
}

export interface Trip {
	name: string;
}

export enum ModalState {
	IDLE = 'IDLE',
	BUDGET = 'BUDGET',
	CHAT = 'CHAT',
	GALLERY = 'GALLERY',
	MAP = 'MAP',
	DOCUMENT = 'DOCUMENT',
	ITINERARIES = 'ITINERARIES',
}

export interface User {
	firstname: string;
	lastname: string;
	email: string;
	password: string;
	trips: Trip[];
}
