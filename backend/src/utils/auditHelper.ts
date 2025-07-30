import AuditController from '../controllers/auditController';
import { AuditActionType } from '../models/AuditLog';
import { Types } from 'mongoose';

const auditController = new AuditController();

export interface AuditLogData {
	tripId: string | Types.ObjectId;
	userId: string | Types.ObjectId;
	actionType: AuditActionType;
	description: string;
	module: string;
	metadata?: any;
}

export async function createAuditLog(data: AuditLogData) {
	try {
		return await auditController.createAuditLog(
			data.tripId,
			data.userId,
			data.actionType,
			data.description,
			data.module,
			data.metadata
		);
	} catch (error) {
		console.error('Failed to create audit log:', error);
		// Don't throw error to avoid breaking main functionality
		return null;
	}
}

// Helper functions for common audit scenarios
export async function logActivityAdd(
	tripId: string | Types.ObjectId,
	userId: string | Types.ObjectId,
	module: string,
	itemName: string,
	metadata?: any
) {
	return createAuditLog({
		tripId,
		userId,
		actionType: AuditActionType.ADD,
		description: `Added ${itemName}`,
		module,
		metadata,
	});
}

export async function logActivityEdit(
	tripId: string | Types.ObjectId,
	userId: string | Types.ObjectId,
	module: string,
	itemName: string,
	metadata?: any
) {
	return createAuditLog({
		tripId,
		userId,
		actionType: AuditActionType.EDIT,
		description: `Edited ${itemName}`,
		module,
		metadata,
	});
}

export async function logActivityDelete(
	tripId: string | Types.ObjectId,
	userId: string | Types.ObjectId,
	module: string,
	itemName: string,
	metadata?: any
) {
	return createAuditLog({
		tripId,
		userId,
		actionType: AuditActionType.DELETE,
		description: `Deleted ${itemName}`,
		module,
		metadata,
	});
} 