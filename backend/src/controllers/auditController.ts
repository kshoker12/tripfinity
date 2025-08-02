import { Request, Response } from 'express';
import AuditLog from '../models/AuditLog';
import { AuditActionType } from '../models/AuditLog';
import { Types } from 'mongoose';
import type { SocketController } from './controllers';
import { Server as SocketIOServer, Socket } from 'socket.io';

export default class AuditController {
	async createAuditLog(
		tripId: string | Types.ObjectId,
		userId: string | Types.ObjectId,
		actionType: AuditActionType,
		description: string,
		module: string,
		metadata: any = {}
	) {
		try {
			const auditLog = new AuditLog({
				trip_id: tripId,
				user_id: userId,
				action_type: actionType,
				description,
				module,
				metadata,
			});

			await auditLog.save();
			return auditLog;
		} catch (error) {
			console.error('Error creating audit log:', error);
			throw error;
		}
	}

	async getAuditLogs(req: Request, res: Response) {
		try {
			const { tripId } = req.params;
			const { page = 1, limit = 50, module } = req.query;

			const query: any = { trip_id: tripId };
			if (module) {
				query.module = module;
			}

			const skip = (Number(page) - 1) * Number(limit);

			const auditLogs = await AuditLog.find(query)
				.populate('user_id', 'firstName lastName username photo')
				.sort({ createdAt: -1 })
				.skip(skip)
				.limit(Number(limit));

			const total = await AuditLog.countDocuments(query);

			res.json({
				auditLogs,
				pagination: {
					currentPage: Number(page),
					totalPages: Math.ceil(total / Number(limit)),
					totalItems: total,
					hasNext: skip + auditLogs.length < total,
					hasPrev: Number(page) > 1,
				},
			});
		} catch (error) {
			console.error('Error fetching audit logs:', error);
			res.status(500).json({ error: 'Failed to fetch audit logs' });
		}
	}

	async getAuditLogsByModule(req: Request, res: Response) {
		try {
			const { tripId, module } = req.params;
			const { limit = 20 } = req.query;

			const auditLogs = await AuditLog.find({
				trip_id: tripId,
				module: module,
			})
				.populate('user_id', 'firstName lastName username photo')
				.sort({ createdAt: -1 })
				.limit(Number(limit));

			res.json({ auditLogs });
		} catch (error) {
			console.error('Error fetching module audit logs:', error);
			res.status(500).json({ error: 'Failed to fetch module audit logs' });
		}
	}
}

// Socket controller for audit logs
export const auditSocketController: SocketController = {
	general: {},
	trip: {
		'audit:logs:get': async (sessionInfo, io: SocketIOServer, socket: Socket, callback, queryParams) => {
			try {
				const { page = 1, limit = 20, module } = queryParams || {};
				
				console.log('Backend received query:', { page, limit, module, tripId: sessionInfo.tripId });

				const query: any = { trip_id: sessionInfo.tripId };
				if (module && module !== 'all') {
					query.module = module;
				}

				// Get total count first
				const total = await AuditLog.countDocuments(query);
				
				// Always use exactly 20 logs per page
				const pageSize = 20;
				const pageNumber = Number(page) || 1;
				const skip = (pageNumber - 1) * pageSize;
				
				console.log('Backend pagination:', { 
					skip, 
					limit: pageSize, 
					page: pageNumber,
					total
				});

				const auditLogs = await AuditLog.find(query)
					.populate('user_id', 'firstName lastName username photo')
					.sort({ createdAt: -1 })
					.skip(skip)
					.limit(pageSize);

				const totalPages = Math.ceil(total / pageSize);
				
				console.log('Backend results:', { 
					found: auditLogs.length, 
					total, 
					currentPage: pageNumber,
					totalPages,
					itemsPerPage: pageSize
				});

				callback!({
					data: {
						auditLogs,
						pagination: {
							currentPage: pageNumber,
							totalPages,
							totalItems: total,
							hasNext: pageNumber < totalPages,
							hasPrev: pageNumber > 1,
						},
					},
				});
			} catch (error) {
				console.error('❌ Error fetching audit logs via socket:', error);
				callback!({ error: `Failed to fetch audit logs: ${(error as Error).message}` });
			}
		},

		'audit:logs:module:get': async (sessionInfo, io: SocketIOServer, socket: Socket, callback, queryParams) => {
			try {
				const { module, limit = 20 } = queryParams || {};
				
				const auditLogs = await AuditLog.find({
					trip_id: sessionInfo.tripId,
					module: module,
				})
					.populate('user_id', 'firstName lastName username photo')
					.sort({ createdAt: -1 })
					.limit(Number(limit));

				callback!({ data: { auditLogs } });
			} catch (error) {
				console.error('❌ Error fetching module audit logs via socket:', error);
				callback!({ error: `Failed to fetch module audit logs: ${(error as Error).message}` });
			}
		},
	},
}; 