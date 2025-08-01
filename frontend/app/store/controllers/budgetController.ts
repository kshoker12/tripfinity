import { addGroupPurchase, addTransaction, fetchBudgetData } from "../slices/budgetSlice";
import type { SocketController } from "./controllers";

export default {
    initializations: [
        // Budget data is now fetched as part of joinTripRoom to prevent flashing
    ],
    listeners: {
        'budget:group:added': (trip, socket, { dispatch }, groupExpense) => {
            dispatch(addGroupPurchase(groupExpense));
        },
        'budget:transactions:added': (trip, socket, { dispatch }, transaction) => {
            dispatch(addTransaction(transaction));
        },
    }
} as SocketController;
