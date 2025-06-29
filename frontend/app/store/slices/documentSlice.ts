import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Code, DocumentState, VaultDocument } from '~/types/documentTypes';

/** @description Document variables along with the reducer functions to modify them */
/** TODO: @Dylan */

// Initial State
const initialState: DocumentState = {
	sharedDocuments: [],
	sharedCodes: [{ id: '1', value: 'TEST1', name: 'airBnB' }],
	personalDocuments: [],
	personalCodes: [
		{
			userID: '1',
			codes: [{ id: '2', value: 'TEST1', name: 'hello' }],
		},
	],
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
		setPersonalDocuments(state, action: PayloadAction<{ userID: string; documents: VaultDocument[] }>) {
			const existingIndex = state.personalDocuments.findIndex((record) => record.userID === action.payload.userID);

			if (existingIndex !== -1) {
				// If record exists, replace existing array
				state.personalDocuments[existingIndex].documents = action.payload.documents;
			} else {
				// If record doesn't exist, create a new one
				state.personalDocuments.push({
					userID: action.payload.userID,
					documents: action.payload.documents,
				});
			}
		},
		/**
		 * Add a single document to personal documents list.
		 * action.payload is a VaultDocument object.
		 */
		addPersonalDocument(state, action: PayloadAction<{ userID: string; document: VaultDocument }>) {
			const existingIndex = state.personalDocuments.findIndex((record) => record.userID === action.payload.userID);

			if (existingIndex !== -1) {
				// If record exists, append the new document to the existing array
				state.personalDocuments[existingIndex].documents.push(action.payload.document);
			} else {
				// If record doesn't exist, create a new one
				state.personalDocuments.push({
					userID: action.payload.userID,
					documents: [action.payload.document],
				});
			}
		},
		/**
		 * Remove a personal VaultDocument by its unique ID.
		 * action.payload is the ID (string) of the document to remove.
		 */
		removePersonalDocument(state, action: PayloadAction<{ userID: string; docID: string }>) {
			const userIndex = state.personalDocuments.findIndex((record) => record.userID === action.payload.userID);

			state.personalDocuments[userIndex].documents = state.personalDocuments[userIndex].documents.filter((doc) => doc.id !== action.payload.docID);
		},
		/**
		 * Add a personal Code
		 * @param state
		 * @param action
		 */
		addPersonalCode(state, action: PayloadAction<{ userID: string; code: Code }>) {
			const existingIndex = state.personalCodes.findIndex((record) => record.userID === action.payload.userID);

			if (existingIndex !== -1) {
				// If record exists, append the new code to the existing array
				state.personalCodes[existingIndex].codes.push(action.payload.code);
			} else {
				// If record doesn't exist, create a new one
				state.personalCodes.push({
					userID: action.payload.userID,
					codes: [action.payload.code],
				});
			}
		},
		removePersonalCode(state, action: PayloadAction<{ userID: string; codeID: string }>) {
			const userIndex = state.personalCodes.findIndex((record) => record.userID === action.payload.userID);

			state.personalCodes[userIndex].codes = state.personalCodes[userIndex].codes.filter((code) => code.id !== action.payload.codeID);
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
		},
	},
});

// 4) Export actions and reducer
export const { addPersonalCode, addSharedCode, addPersonalDocument, addSharedDocument, removePersonalDocument, removeSharedDocument, removeSharedCode, removePersonalCode } = documentSlice.actions;

export default documentSlice.reducer;
