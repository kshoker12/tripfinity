import GroupPurchase from '../models/Budget/GroupPurchase';
import Transaction from '../models/Budget/Transaction';
import type { SocketController } from './controllers';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { logActivityAdd } from '../utils/auditHelper';

const budgetController: SocketController = {
	general: {},
	trip: {
		'budget:data:get': async (sessionInfo, io: SocketIOServer, socket: Socket, callback) => {
			try {
				const groupPurchases = await GroupPurchase.find({
					trip_id: sessionInfo.tripId,
				});
				const transactions = await Transaction.find({
					trip_id: sessionInfo.tripId,
				});
				callback!({ data: { groupPurchases, transactions } });
			} catch (error) {
				console.error('❌ Error fetching budget data:', error);
				callback!({ error: `Failed to fetch budget data: ${(error as Error).message}` });
			}
		},
		'budget:transactions:add': async (
			sessionInfo,
			io: SocketIOServer,
			socket: Socket,
			callback,
			transactionData: {
				sender_id: string;
				receiver_id: string;
				amount: number;
				method: string;
				date: string;
			}
		) => {
			try {
				const transaction = new Transaction({
					trip_id: sessionInfo.tripId,
					amount: transactionData.amount,
					sender_id: transactionData.sender_id,
					method: transactionData.method,
					receiver_id: transactionData.receiver_id,
					date: transactionData.date,
				});
				await transaction.save();

				// Create audit log
				await logActivityAdd(
					sessionInfo.tripId,
					sessionInfo.userId,
					'budget',
					`transaction of $${transactionData.amount}`,
					{ transactionId: transaction._id, method: transactionData.method }
				);

				io.to(`trip-${sessionInfo.tripId}`).emit('budget:transactions:added', transaction);
				callback!({ data: 'success' });
			} catch (err) {
				console.error('❌ Error adding transaction:', err);
				callback!({ error: `Failed to add transactions: ${(err as Error).message}` });
			}
		},
		'budget:group:add': async (
			sessionInfo,
			io: SocketIOServer,
			socket: Socket,
			callback,
			groupExpense: {
				cost: number;
				description: string;
				split_type: string;
				date: string;
				purchase_id: string;
				splits?: Array<{ member_id: string; amount: number }>;
			}
		) => {
			try {
				const groupPurchase = new GroupPurchase({
					trip_id: sessionInfo.tripId,
					cost: groupExpense.cost,
					description: groupExpense.description,
					split_type: groupExpense.split_type,
					date: groupExpense.date,
					purchase_id: groupExpense.purchase_id,
					splits: groupExpense.splits?.map(split => ({
						member_id: split.member_id,
						amount: split.amount,
					})),
				});
				await groupPurchase.save();

				// Create audit log
				await logActivityAdd(
					sessionInfo.tripId,
					sessionInfo.userId,
					'budget',
					`group expense "${groupExpense.description}" for $${groupExpense.cost}`,
					{ purchaseId: groupPurchase._id, splitType: groupExpense.split_type }
				);

				io.to(`trip-${sessionInfo.tripId}`).emit('budget:group:added', groupPurchase);
				callback!({ data: groupPurchase });
			} catch (err) {
				console.error('❌ Error adding group purchase:', err);
				callback!({ error: `Failed to add group purchase: ${(err as Error).message}` });
			}
		},
	},
};

export default budgetController;
