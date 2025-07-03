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
            _
        ) => {
            try {
                const groupPurchases = await GroupPurchase.find({
                    trip_id: sessionInfo.tripId,
                });
                const transactions = await Transaction.find({
                    trip_id: sessionInfo.tripId,
                });

                socket.emit("budget:data:success", {
                    groupPurchases,
                    transactions,
                });
            } catch (error) {
                console.error("❌ Error fetching budget data:", error);
                socket.emit("budget:data:error", {
                    message: "Failed to fetch budget data",
                });
            }
        },
        "budget:transactions:add": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            _,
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
                socket.emit("budget:transactions:add:success", "success");
            } catch (err) {
                console.error("❌ Error adding transaction:", err);
                socket.emit("budget:transactions:add:error", {
                    message: "Failed to add transaction",
                });
            }
        },
        "budget:group:add": async (
            sessionInfo,
            io: SocketIOServer,
            socket: Socket,
            _,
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
                socket.emit("budget:group:add:success", "success");
            } catch (err) {
                console.error("❌ Error adding group purchase:", err);
                socket.emit("budget:group:add:error", {
                    message: "Failed to add group purchase",
                });
            }
        },
    },
};

export default budgetController;
