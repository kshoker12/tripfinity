import type { User } from './appTypes';

export interface Transaction {
	_id: string;
	trip_id: string;
	sender_id: string;
	receiver_id: string;
	amount: number;
	date: string;
	method: string;
}

export interface GroupPurchase {
	_id: string;
	trip_id: string;
	date: string;
	purchase_id: string;
	cost: number;
	split_type: string;
	description: string;
	splits?: {member_id: string; amount: number}[];
}

export interface CalculatedPaymentOwed {
	sender_id: string;
	receiver_id: string;
	amount: number;
}

export interface BudgetState {
	calculatedPaymentsOwed: CalculatedPaymentOwed[];
	groupPurchases: GroupPurchase[];
	transactions: Transaction[];
}
