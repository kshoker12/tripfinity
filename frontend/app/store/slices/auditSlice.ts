import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { AuditState, AuditLog } from '~/types/auditTypes';
import socketManager from '~/lib/socket';

const initialState: AuditState = {
	auditLogs: [],
	loading: false,
	error: null,
	pagination: null,
};

export const fetchAuditLogs = createAsyncThunk(
	'audit/fetchAuditLogs',
	async (
		params: {
			tripId: string;
			page?: number;
			limit?: number;
			module?: string;
		},
		{ rejectWithValue }
	) => {
		try {
			console.log('Frontend sending audit logs request:', { 
				page: params.page, 
				limit: params.limit, 
				tripId: params.tripId,
				module: params.module 
			});
			const response = await socketManager.emitWithCallback<{
				auditLogs: AuditLog[];
				pagination: {
					currentPage: number;
					totalPages: number;
					totalItems: number;
					hasNext: boolean;
					hasPrev: boolean;
				};
			}>('audit:logs:get', 15, {
				tripId: params.tripId,
				page: params.page || 1,
				limit: params.limit || 50,
				module: params.module || 'all',
			});
			return response;
		} catch (error) {
			return rejectWithValue((error as Error).message);
		}
	}
);

export const fetchModuleAuditLogs = createAsyncThunk(
	'audit/fetchModuleAuditLogs',
	async (
		params: {
			tripId: string;
			module: string;
			limit?: number;
		},
		{ rejectWithValue }
	) => {
		try {
			const response = await socketManager.emitWithCallback<{
				auditLogs: AuditLog[];
			}>('audit:logs:module:get', 15, {
				tripId: params.tripId,
				module: params.module,
				limit: params.limit || 20,
			});
			return response;
		} catch (error) {
			return rejectWithValue((error as Error).message);
		}
	}
);

const auditSlice = createSlice({
	name: 'audit',
	initialState,
	reducers: {
		clearAuditLogs: (state) => {
			state.auditLogs = [];
			state.pagination = null;
			state.error = null;
		},
		addAuditLog: (state, action: PayloadAction<AuditLog>) => {
			state.auditLogs.unshift(action.payload);
		},
		setCurrentPage: (state, action: PayloadAction<number>) => {
			if (state.pagination) {
				state.pagination.currentPage = action.payload;
			}
		}
	},
	extraReducers: (builder) => {
		builder
			.addCase(fetchAuditLogs.pending, (state) => {
				state.loading = true;
				state.error = null;
			})
			.addCase(fetchAuditLogs.fulfilled, (state, action) => {
				state.loading = false;
				state.auditLogs = action.payload.auditLogs;
				state.pagination = action.payload.pagination;
			})
			.addCase(fetchAuditLogs.rejected, (state, action) => {
				state.loading = false;
				state.error = action.payload as string;
			})
			.addCase(fetchModuleAuditLogs.pending, (state) => {
				state.loading = true;
				state.error = null;
			})
			.addCase(fetchModuleAuditLogs.fulfilled, (state, action) => {
				state.loading = false;
				state.auditLogs = action.payload.auditLogs;
				state.pagination = null; // Module logs don't have pagination
			})
			.addCase(fetchModuleAuditLogs.rejected, (state, action) => {
				state.loading = false;
				state.error = action.payload as string;
			});
	},
});

export const { clearAuditLogs, addAuditLog, setCurrentPage } = auditSlice.actions;
export default auditSlice.reducer; 