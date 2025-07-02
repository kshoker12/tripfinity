export enum ViewType {
	Personal = 'personal',
	Shared = 'shared',
}

export interface Code {
	_id: string;
	trip_id: string;
	user_id?: string;
	name: string;
	value: string;
	type: ViewType;
}

export interface VaultDocument {
	_id: string;
	trip_id: string;
	user_id?: string;
	name: string;
	url: string;
	type: string;
	kind: ViewType;
	aspectRatio?: number;
}

export interface DocumentState {
	documents: VaultDocument[];
	codes: Code[];
}
