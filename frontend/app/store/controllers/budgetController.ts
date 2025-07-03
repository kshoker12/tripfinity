import { addGroupPurchase, addTransaction, fetchBudgetData } from "../slices/budgetSlice";
import type { SocketController } from "./controllers";

export default {
    initializations: [
        async (trip, socket, { dispatch }) => {
            dispatch(fetchBudgetData())
        }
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
