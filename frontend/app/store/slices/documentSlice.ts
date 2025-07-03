import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { socketManager } from '~/lib/socket';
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
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));

		const { activeUserId } = getState().app;
		socket.emit('documents:data:get', activeUserId);

		socket.once('documents:data:success', ({ documents, codes }) => {
			resolve({ documents, codes });
		});

		socket.once('documents:data:error', (error: { message: string }) => {
			console.error('❌ Received chat:messages:error', error);
			reject(rejectWithValue(error.message));
		});
	});
});

export const initPersonalDocument = createAsyncThunk<VaultDocument, Partial<VaultDocument>>('document/initPersonalDocument', async (documentData, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		socket.emit('document:add', documentData);

		socket.once('document:add:success', (document) => {
			resolve(document);
		});

		socket.once('document:add:error', (error: { message: string }) => {
			reject(rejectWithValue(error.message));
		});
	});
});

export const initSharedDocument = createAsyncThunk<string, Partial<VaultDocument>>('document/initSharedDocument', async (documentData, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		socket.emit('document:add', documentData);

		socket.once('document:add:success', (status) => {
			resolve(status);
		});

		socket.once('document:add:error', (error: { message: string }) => {
			reject(rejectWithValue(error.message));
		});
	});
});

export const initPersonalCode = createAsyncThunk<Code, Partial<Code>>('document/initPersonalCode', async (codeData, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		socket.emit('document:code:add', codeData);

		socket.once('document:code:add:success', (code) => {
			resolve(code);
		});

		socket.once('document:code:add:error', (error: { message: string }) => {
			reject(rejectWithValue(error.message));
		});
	});
});

export const deletePersonalCode = createAsyncThunk<string, string>('document/deletePersonalCode', async (codeId, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		socket.emit('document:code:delete', { codeId, type: 'personal' });

		socket.once('document:code:delete:success', (code_id) => {
			resolve(code_id);
		});

		socket.once('document:code:delete:error', (error: { message: string }) => {
			reject(rejectWithValue(error.message));
		});
	});
});

export const deleteSharedCode = createAsyncThunk<string, string>('document/deleteSharedCode', async (codeId, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		socket.emit('document:code:delete', { codeId, type: 'shared' });

		socket.once('document:code:delete:success', (status) => {
			resolve(status);
		});

		socket.once('document:code:delete:error', (error: { message: string }) => {
			reject(rejectWithValue(error.message));
		});
	});
});

export const deletePersonalDocument = createAsyncThunk<string, string>('document/deletePersonalDocument', async (documentId, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		socket.emit('document:delete', { documentId, type: 'personal' });

		socket.once('document:delete:success', (document_id) => {
			resolve(document_id);
		});

		socket.once('document:delete:error', (error: { message: string }) => {
			reject(rejectWithValue(error.message));
		});
	});
});

export const deleteSharedDocument = createAsyncThunk<string, string>('document/deleteSharedCode', async (documentId, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		socket.emit('document:delete', { documentId, type: 'shared' });

		socket.once('document:delete:success', (status) => {
			resolve(status);
		});

		socket.once('document:delete:error', (error: { message: string }) => {
			reject(rejectWithValue(error.message));
		});
	});
});

export const initSharedCode = createAsyncThunk<Code, Partial<Code>>('document/initSharedCode', async (codeData, { rejectWithValue }) => {
	return new Promise((resolve, reject) => {
		const socket = socketManager?.socket;
		if (!socket) return reject(rejectWithValue('Socket not connected'));
		socket.emit('document:code:add', codeData);

		socket.once('documents:code:add:success', (status) => {
			resolve(status);
		});

		socket.once('documents:code:add:error', (error: { message: string }) => {
			reject(rejectWithValue(error.message));
		});
	});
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
			.addCase(initPersonalDocument.fulfilled, (state, action: PayloadAction<VaultDocument>) => {
				state.documents.push(action.payload);
			})
			.addCase(initPersonalCode.fulfilled, (state, action: PayloadAction<Code>) => {
				state.codes.push(action.payload);
			})
			.addCase(deletePersonalCode.fulfilled, (state, action: PayloadAction<string>) => {
				const codeIndex = state.codes.findIndex((code) => code._id === action.payload);
				if (codeIndex !== -1) {
					state.codes.splice(codeIndex, 1);
				}
			})
			.addCase(deletePersonalDocument.fulfilled, (state, action: PayloadAction<string>) => {
				const docIndex = state.documents.findIndex((doc) => doc._id === action.payload);
				if (docIndex !== -1) {
					state.documents.splice(docIndex, 1);
				}
			});
	},
});

// 4) Export actions and reducer
export const { removeCode, removeDocument, addCode, addDocument } = documentSlice.actions;

export default documentSlice.reducer;
