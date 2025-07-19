import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import socketManager from '~/lib/socket';
import type { Code, DocumentState, VaultDocument } from '~/types/documentTypes';
import type { RootState } from '../store';

/** @description Document variables along with the reducer functions to modify them */
/** TODO: @Dylan */

// Initial State
const initialState: DocumentState = {
	documents: [],
	codes: [],
};

export const fetchDocumentDrawerData = createAsyncThunk<{ documents: VaultDocument[]; codes: Code[] }, void, { state: RootState }>('document/fetchDocumentDrawerData', async (_, { rejectWithValue, getState }) => {
	const { _id: activeUserId } = getState().user.user!;
	return await socketManager.emitWithCallback(`documents:data:get`, 120, activeUserId);
});

export const initPersonalDocument = createAsyncThunk<
	VaultDocument, 
	Partial<VaultDocument>
>('document/initPersonalDocument', async (documentData) => {
	return await socketManager.emitWithCallback('document:add', 15, documentData);
});

export const initSharedDocument = createAsyncThunk<
	string, 
	Partial<VaultDocument>
>('document/initSharedDocument', async (documentData) => {
	return await socketManager.emitWithCallback('document:add', 15, documentData);
});

export const initPersonalCode = createAsyncThunk<
	Code, 
	Partial<Code>
>('document/initPersonalCode', async (codeData) => {
	return await socketManager.emitWithCallback('document:code:add', 15, codeData);
});

export const deletePersonalCode = createAsyncThunk<
	string, 
	string
>('document/deletePersonalCode', async (codeId) => {
	return await socketManager.emitWithCallback('document:code:delete', 15, { codeId, type: 'personal' });
});

export const deleteSharedCode = createAsyncThunk<
	string, 
	string
>('document/deleteSharedCode', async (codeId) => {
	return await socketManager.emitWithCallback('document:code:delete', 15, { codeId, type: 'shared' });
});

export const deletePersonalDocument = createAsyncThunk<
	string, 
	string
>('document/deletePersonalDocument', async (documentId) => {
	return await socketManager.emitWithCallback('document:delete', 15, { documentId, type: 'personal' });
});

export const deleteSharedDocument = createAsyncThunk<
	string, 
	string
>('document/deleteSharedDocument', async (documentId) => {
	return await socketManager.emitWithCallback('document:delete', 15, { documentId, type: 'shared' });
});

export const initSharedCode = createAsyncThunk<
	Code, 
	Partial<Code>
>('document/initSharedCode', async (codeData) => {
	return await socketManager.emitWithCallback('document:code:add', 15, codeData);
});

// Document slice
const documentSlice = createSlice({
	name: 'Document Reducer',
	initialState,
	reducers: {
		addDocument(state, action: PayloadAction<VaultDocument>) {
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
			.addCase(fetchDocumentDrawerData.fulfilled, (state, action: PayloadAction<{ documents: VaultDocument[]; codes: Code[] }>) => {
				const { documents, codes } = action.payload;
				state.documents = documents;
				state.codes = codes;
			})
			.addCase(fetchDocumentDrawerData.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occured');
			});
		builder
			.addCase(initPersonalDocument.fulfilled, (state, action: PayloadAction<VaultDocument>) => {
				state.documents.push(action.payload);
			})
			.addCase(initPersonalDocument.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occured');
			});
		builder
			.addCase(initSharedDocument.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occured');
			})
		builder
			.addCase(deletePersonalCode.fulfilled, (state, action: PayloadAction<string>) => {
				const codeIndex = state.codes.findIndex((code) => code._id === action.payload);
				if (codeIndex !== -1) {
					state.codes.splice(codeIndex, 1);
				}
			})
			.addCase(deletePersonalCode.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occured');
			});
		builder
			.addCase(deleteSharedCode.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occured');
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
				console.error(error.message ?? 'Unexpected error occured');
			});
		builder
			.addCase(deleteSharedDocument.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occured');
			});
		builder
			.addCase(initSharedCode.rejected, ( state, { error }) => {
				console.error(error.message ?? 'Unexpected error occured');
			});
	},
});

// 4) Export actions and reducer
export const { removeCode, removeDocument, addCode, addDocument } = documentSlice.actions;

export default documentSlice.reducer;
