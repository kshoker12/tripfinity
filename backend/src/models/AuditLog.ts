import { Schema, model, Types } from 'mongoose';

export enum AuditActionType {
	ADD = 'add',
	DELETE = 'delete',
	EDIT = 'edit',
}

const auditLogSchema = new Schema(
	{
		trip_id: {
			type: Types.ObjectId,
			ref: 'Trip',
			required: true,
		},
		user_id: {
			type: Types.ObjectId,
			ref: 'User',
			required: true,
		},
		action_type: {
			type: String,
			enum: Object.values(AuditActionType),
			required: true,
		},
		description: {
			type: String,
			required: true,
		},
		module: {
			type: String,
			required: true,
		}, // e.g., 'itinerary', 'budget', 'chat', 'gallery', 'map', 'document'
		metadata: {
			type: Schema.Types.Mixed,
			default: {},
		}, // Additional context data
	},
	{
		timestamps: true,
	}
);

// Index for efficient querying
auditLogSchema.index({ trip_id: 1, createdAt: -1 });
auditLogSchema.index({ user_id: 1, createdAt: -1 });

export default model('AuditLog', auditLogSchema); 