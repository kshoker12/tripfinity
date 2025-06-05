export interface AppState {
	modalState: ModalState;
	users: User[];
	activeUser: number;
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
	id: number;
	firstname: string;
	lastname: string;
	email: string;
	password: string;
	trips: Trip[];
}
