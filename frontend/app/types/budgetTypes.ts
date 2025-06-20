import type { User } from './appTypes';

export interface BudgetState {}

export interface transaction {
	senderId: number;
	receiverId: number;
	amount: number;
	date: string;
	method: string;
}

export interface groupPurchase {
	date: string;
	purchaserId: number;
	cost: number;
	description: string;
	splitType: string;
}

export interface calculatedPaymentOwed {
	senderId: number;
	receiverId: number;
	amount: number;
}

export interface BudgetState {
	calculatedPaymentsOwed: calculatedPaymentOwed[];
	groupPurchases: groupPurchase[];
	transactions: transaction[];
}
