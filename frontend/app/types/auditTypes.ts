export enum AuditActionType {
	ADD = 'add',
	DELETE = 'delete',
	EDIT = 'edit',
}

export interface AuditLog {
	_id: string;
	trip_id: string;
	user_id: {
		_id: string;
		firstName: string;
		lastName: string;
		username: string;
		photo?: string;
	};
	action_type: AuditActionType;
	description: string;
	module: string;
	metadata?: any;
	createdAt: string;
	updatedAt: string;
}

export interface AuditLogsResponse {
	auditLogs: AuditLog[];
	pagination: {
		currentPage: number;
		totalPages: number;
		totalItems: number;
		hasNext: boolean;
		hasPrev: boolean;
	};
}

export interface ModuleAuditLogsResponse {
	auditLogs: AuditLog[];
}

export interface AuditState {
	auditLogs: AuditLog[];
	loading: boolean;
	error: string | null;
	pagination: {
		currentPage: number;
		totalPages: number;
		totalItems: number;
		hasNext: boolean;
		hasPrev: boolean;
	} | null;
} 