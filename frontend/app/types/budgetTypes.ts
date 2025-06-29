import type { User } from './appTypes';

export interface BudgetState {}

export interface transaction {
	senderId: string;
	receiverId: string;
	amount: number;
	date: string;
	method: string;
}

export interface groupPurchase {
	date: string;
	purchaserId: string;
	cost: number;
	description: string;
	splitType: string;
}

export interface calculatedPaymentOwed {
	senderId: string;
	receiverId: string;
	amount: number;
}

export interface BudgetState {
	calculatedPaymentsOwed: calculatedPaymentOwed[];
	groupPurchases: groupPurchase[];
	transactions: transaction[];
}
