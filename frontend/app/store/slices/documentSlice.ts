import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import socketManager from '~/lib/socket';
import type {Code, DocumentData, DocumentMetadata, DocumentState, UploadedDocument} from '~/types/documentTypes';
import type { RootState } from '../store';
import api from "~/api/axios";

/** @description Document variables along with the reducer functions to modify them */
/** TODO: @Dylan */

// Initial State
const initialState: DocumentState = {
	documents: [],
	documentsData: new Map<string, DocumentData>(),
	codes: [],
};

/** Fetch Metadata for all documents in this trip's document drawer */
export const fetchDocumentDrawerMetadata = createAsyncThunk<{ documents: DocumentMetadata[]; codes: Code[] }, void, { state: RootState }>('document/fetchDocumentDrawerData', async (_, { rejectWithValue, getState }) => {
	const { _id: activeUserId } = getState().user.user!;
	console.log("Fetching document drawerData for user: ", activeUserId);
	return await socketManager.emitWithCallback(`documents:data:get`, 120, activeUserId);
});


/** ~~~~~~~~~~~~~~~~~~~~~~~~~~ DOCUMENTS ~~~~~~~~~~~~~~~~~~~~~~ **/

/** Create a new personal document */
export const initPersonalDocument = createAsyncThunk<
	DocumentMetadata,
	UploadedDocument
>('document/initPersonalDocument', async (documentData) => {
	return await socketManager.emitWithCallback('document:add', 15, documentData);
});

/** Create a new shared document */
export const initSharedDocument = createAsyncThunk<
	string,
	UploadedDocument
>('document/initSharedDocument', async (documentData) => {
	return await socketManager.emitWithCallback('document:add', 15, documentData);
});

/** Delete the personal document with id documentId */
export const deletePersonalDocument = createAsyncThunk<
	string,
	string
>('document/deletePersonalDocument', async (documentId) => {
	return await socketManager.emitWithCallback('document:delete', 15, {documentId, type: 'personal'});
});

/** Delete the shared document with id documentId */
export const deleteSharedDocument = createAsyncThunk<
	string,
	string
>('document/deleteSharedDocument', async (documentId) => {
	return await socketManager.emitWithCallback('document:delete', 15, {documentId, type: 'shared'});
});

export const fetchDocumentDisplayData = createAsyncThunk<
	DocumentData,
	DocumentMetadata
>('document/fetchDocumentDrawerDisplayData', async (document: DocumentMetadata) => {
	console.log("Fetching drawer display data for document with id: ", document._id);
	return await api.get(`/document/data/${document.data_ref}`).then(res => res.data);
});


/** ~~~~~~~~~~~~~~~~~~~~~ CODES ~~~~~~~~~~~~~~~~~~~~~ **/

/** Create a new personal code */
export const initPersonalCode = createAsyncThunk<
	Code,
	Partial<Code>
>('document/initPersonalCode', async (codeData) => {
	return await socketManager.emitWithCallback('document:code:add', 15, codeData);
});

/** Delete the personal code with id codeId */
export const deletePersonalCode = createAsyncThunk<
	string,
	string
>('document/deletePersonalCode', async (codeId) => {
	return await socketManager.emitWithCallback('document:code:delete', 15, {codeId, type: 'personal'});
});

/** Delete the shared code with id codeId */
export const deleteSharedCode = createAsyncThunk<
	string,
	string
>('document/deleteSharedCode', async (codeId) => {
	return await socketManager.emitWithCallback('document:code:delete', 15, {codeId, type: 'shared'});
});

/** Create a new shared code */
export const initSharedCode = createAsyncThunk<
	Code,
	Partial<Code>
>('document/initSharedCode', async (codeData) => {
	return await socketManager.emitWithCallback('document:code:add', 15, codeData);
});




/** ~~~~~~~~~~~~~~~~ DOCUMENT SLICE ~~~~~~~~~~~~~~~~~~~~ **/
const documentSlice = createSlice({
	name: 'Document Reducer',
	initialState,
	reducers: {
		addDocument(state, action: PayloadAction<DocumentMetadata>) {
			state.documents.push(action.payload);
		},
		addCode(state, action: PayloadAction<Code>) {
			state.codes.push(action.payload);
		},
		removeCode(state, action: PayloadAction<string>) {
			const codeIndex = state.codes.findIndex((code) => code._id === action.payload);
			if (codeIndex !== -1) {
				state.codes.splice(codeIndex, 1);
			}
		},
		removeDocument(state, action: PayloadAction<string>) {
			const docIndex = state.documents.findIndex((doc) => doc._id === action.payload);
			if (docIndex !== -1) {
				state.documents.splice(docIndex, 1);
			}
		},
	},
	extraReducers(builder) {
		builder
			.addCase(fetchDocumentDrawerMetadata.fulfilled, (state, action: PayloadAction<{ documents: DocumentMetadata[]; codes: Code[] }>) => {
				const { documents, codes } = action.payload;
				state.documents = documents;
				state.codes = codes;
			})
			.addCase(fetchDocumentDrawerMetadata.rejected, (state, { error }) => {
				console.error(error.message ?? 'Unexpected error occurred');
			})
			.addCase(fetchDocumentDrawerMetadata.pending, (state) => {
				state.documents = [];
				state.codes = [];
			});

		/* Personal Document Upload */
		builder
			.addCase(initPersonalDocument.fulfilled, (state, action: PayloadAction<DocumentMetadata>) => {
				state.documents.push(action.payload);
			})
			.addCase(initPersonalDocument.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occurred');
			});

		builder
			.addCase(initSharedDocument.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occurred');
			});

		builder
			.addCase(deletePersonalCode.fulfilled, (state, action: PayloadAction<string>) => {
				const codeIndex = state.codes.findIndex((code) => code._id === action.payload);
				if (codeIndex !== -1) {
					state.codes.splice(codeIndex, 1);
				}
			})
			.addCase(deletePersonalCode.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occurred');
			});

		builder
			.addCase(deleteSharedCode.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occurred');
			});

		builder
			.addCase(initPersonalCode.fulfilled, (state, action: PayloadAction<Code>) => {
				state.codes.push(action.payload);
			});

		builder
			.addCase(deletePersonalDocument.fulfilled, (state, action: PayloadAction<string>) => {
				const docIndex = state.documents.findIndex((doc) => doc._id === action.payload);
				if (docIndex !== -1) {
					state.documents.splice(docIndex, 1);
				}
			})
			.addCase(deletePersonalDocument.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occurred');
			});

		builder
			.addCase(deleteSharedDocument.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occurred');
			});

		builder
			.addCase(initSharedCode.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occurred');
			});

		builder
			.addCase(fetchDocumentDisplayData.fulfilled, (state, action: PayloadAction<DocumentData>) => {
				const doc_data = action.payload;
				state.documentsData.set(doc_data._id, doc_data);
			})
			.addCase(fetchDocumentDisplayData.rejected, ( state, { error } ) => {
				console.error(error.message ?? "Unexpected error occurred");
			});
	},
});

// 4) Export actions and reducer
export const { removeCode, removeDocument, addCode, addDocument } = documentSlice.actions;

export default documentSlice.reducer;
