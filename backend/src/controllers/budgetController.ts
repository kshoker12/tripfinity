import GroupPurchase from "../models/Budget/GroupPurchase";
import Transaction from "../models/Budget/Transaction";
import type { SocketController } from "./controllers";
import { Server as SocketIOServer, Socket } from "socket.io";

const budgetController: SocketController = {
    general: {},
    trip: {
        "budget:data:get": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            callback
        ) => {
            try {
                const groupPurchases = await GroupPurchase.find({
                    trip_id: sessionInfo.tripId,
                });
                const transactions = await Transaction.find({
                    trip_id: sessionInfo.tripId,
                });
                callback!({data: {groupPurchases, transactions}});
            } catch (error) {
                console.error("❌ Error fetching budget data:", error);
                callback!({error: `Failed to fetch budget data: ${(error as Error).message}`})
            }
        },
        "budget:transactions:add": async (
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
                io.to(`trip-${sessionInfo.tripId}`).emit(
                    "budget:transactions:added",
                    transaction
                );
                callback!({data: 'success'});
            } catch (err) {
                console.error("❌ Error adding transaction:", err);
                callback!({error: `Failed to add transactions: ${(err as Error).message}`});
            }
        },
        "budget:group:add": async (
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
                });
                await groupPurchase.save();
                io.to(`trip-${sessionInfo.tripId}`).emit(
                    "budget:group:added",
                    groupPurchase
                );
                callback!({data: 'success'});
            } catch (err) {
                console.error("❌ Error adding group purchase:", err);
                callback!({error: `Failed to add group purchase: ${(err as Error).message}`});
            }
        },
    },
};

export default budgetController;
