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

/**
 * This is all the info the client provides to the server with an uploaded document
 */
export interface UploadedDocument {
	trip_id: string;
	user_id?: string;
	name: string;
	data: string;
	type: string;
	kind: ViewType;
	aspectRatio?: number;
}

/**
 * This is the structure of the Document Metadata stored on the server
 */
export interface DocumentMetadata {
	_id: string;
	trip_id: string;
	user_id?: string;
	name: string;
	type: string;
	size: number;
	kind: ViewType;
	aspectRatio?: number;
	data_ref: string; //API endpoint will be set up for getting documents
}

/**
 * This conatins actual image data for each document
 */
export interface DocumentData {
	_id: string;
	data: string;
}

export interface DocumentState {
	documents: DocumentMetadata[];
	documentsData: Record<string, DocumentData>;
	codes: Code[];
}
