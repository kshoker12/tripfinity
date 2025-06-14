import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type {Code, DocumentState, VaultDocument} from '~/types/documentTypes';

/** @description Document variables along with the reducer functions to modify them */
/** TODO: @Dylan */

// Initial State
const initialState: DocumentState = {
	sharedDocuments: [],
	sharedCodes: [{id:"1", value:"TEST1", name:"airBnB"}],
	personalDocuments: [],
	personalCodes: [{id:"2", value:"TEST1", name:"hello"}],
};

// Document slice
const documentSlice = createSlice({
	name: 'Document Reducer',
	initialState,
	reducers: {
		/**
		 * Replace the entire Shared Documents array (e.g., when fetching from a server).
		 * action.payload should be an array of Documents.
		 */
		setSharedDocuments(state, action: PayloadAction<VaultDocument[]>) {
			state.sharedDocuments = action.payload;
		},
		/**
		 * Add a single document to shared documents list.
		 * action.payload is a VaultDocument object.
		 */
		addSharedDocument(state, action: PayloadAction<VaultDocument>) {
			state.sharedDocuments.push(action.payload);
		},
		/**
		 * Remove a shared VaultDocument by its unique ID.
		 * action.payload is the ID (string) of the document to remove.
		 */
		removeSharedDocument(state, action: PayloadAction<string>) {
			state.sharedDocuments = state.sharedDocuments.filter((doc) => doc.id !== action.payload);
		},
		/**
		 * Replace the entire Personal Documents array (e.g., when fetching from a server).
		 * action.payload should be an array of Documents.
		 */
		setPersonalDocuments(state, action: PayloadAction<VaultDocument[]>) {
			state.personalDocuments = action.payload;
		},
		/**
		 * Add a single document to personal documents list.
		 * action.payload is a VaultDocument object.
		 */
		addPersonalDocument(state, action: PayloadAction<VaultDocument>) {
			state.personalDocuments.push(action.payload);
		},
		/**
		 * Remove a personal VaultDocument by its unique ID.
		 * action.payload is the ID (string) of the document to remove.
		 */
		removePersonalDocument(state, action: PayloadAction<string>) {
			state.sharedDocuments = state.sharedDocuments.filter((doc) => doc.id !== action.payload);
		},
		/**
		 * Add a personal Code
		 * @param state
		 * @param action
		 */
		addPersonalCode(state, action: PayloadAction<Code>) {
			state.personalCodes.push(action.payload);
		},
		removePersonalCode(state, action: PayloadAction<string>) {
			state.personalCodes = state.personalCodes.filter((code) => code.id !== action.payload);
		},
		/**
		 * Add a shared Code
		 * @param state
		 * @param action
		 */
		addSharedCode(state, action: PayloadAction<Code>) {
			state.sharedCodes.push(action.payload);
		},
		removeSharedCode(state, action: PayloadAction<string>) {
			state.sharedCodes = state.sharedCodes.filter((code) => code.id !== action.payload);
		}
	},
});

// 4) Export actions and reducer
export const {addPersonalCode, addSharedCode, addPersonalDocument, addSharedDocument} = documentSlice.actions;

export default documentSlice.reducer;
