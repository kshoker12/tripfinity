import type { User } from './appTypes';

export interface BudgetState {}

export interface transactionHistory {
	senderId: Number;
	receiverId: Number;
	amount: Number;
	date: Date;
    method: string;
}

export interface groupPurchase {
    date: Date;
    purchaserId: Number;
    cost: Number;
    description: string;
}

export interface calculatedPaymentsOwed {
    senderId: Number;
    receiverId: Number;
    amount: Number;
}
