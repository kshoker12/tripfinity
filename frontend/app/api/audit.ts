import type { AuditLogsResponse, ModuleAuditLogsResponse } from '~/types/auditTypes';
import api from './axios';

const BASE_URI = '/api/audit';

export async function getAuditLogs(
	tripId: string,
	params?: {
		page?: number;
		limit?: number;
		module?: string;
	}
): Promise<AuditLogsResponse> {
	try {
		const response = await api.get(`${BASE_URI}/${tripId}`, {
			params,
		});
		return response.data;
	} catch (error) {
		console.error('Failed to fetch audit logs:', error);
		throw error;
	}
}

export async function getAuditLogsByModule(
	tripId: string,
	module: string,
	params?: {
		limit?: number;
	}
): Promise<ModuleAuditLogsResponse> {
	try {
		const response = await api.get(`${BASE_URI}/${tripId}/${module}`, {
			params,
		});
		return response.data;
	} catch (error) {
		console.error('Failed to fetch module audit logs:', error);
		throw error;
	}
} 