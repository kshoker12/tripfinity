import type { User } from './appTypes';

export interface BudgetState {}

export interface transactionHistory {
	sender: string;
	receiver: string;
	amount: Number;
	date: Date;
}

export interface groupPurchase {}

export interface requestedTransactions {}
