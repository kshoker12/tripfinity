import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectCalculatedPaymentsOwed } from '~/store/selectors/budgetSelectors';
import { selectTransactions } from '~/store/selectors/budgetSelectors';
import { selectGroupPurchases } from '~/store/selectors/budgetSelectors';
import ButtonGroup from '~/components/shared/ButtonGroup';
import TextAvatar from '~/components/shared/TextAvatar';
import PaymentLogEditor from './PaymentLogEditor';
import { setCalculatedPaymentsOwed } from '~/store/slices/budgetSlice';
import type { CalculatedPaymentOwed } from '~/types/budgetTypes';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { PlusIcon, ArrowUpIcon, ArrowDownIcon } from 'lucide-react';

const formatNumber = (num: number): string => {
	return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

function calculateNetDebts(rawDebts: CalculatedPaymentOwed[], activeUserId: string) {
	const balances = new Map<string, number>();

	for (const debt of rawDebts) {
		const { sender_id, receiver_id, amount } = debt;

		if (sender_id === activeUserId) {
			balances.set(receiver_id, (balances.get(receiver_id) ?? 0) - amount);
		} else if (receiver_id === activeUserId) {
			balances.set(sender_id, (balances.get(sender_id) ?? 0) + amount);
		}
	}

	const youOwe: { user_id: string, amount: number }[] = [];
	const owesYou: { user_id: string, amount: number }[] = [];

	for (const [otherUserId, balance] of balances.entries()) {
		if (balance > 0.01) {
			owesYou.push({ user_id: otherUserId, amount: balance });
		} else if (balance < -0.01) {
			youOwe.push({ user_id: otherUserId, amount: -balance });
		}
	}

	return { youOwe, owesYou };
}

export default function Balance() {
	const { members: users } = useAppSelector(selectTrip)!;
	const activeUserId = useAppSelector(selectUserProfile)!._id;
	const groupPurchases = useAppSelector(selectGroupPurchases);
	const dispatch = useAppDispatch();
	const calculatedPaymentOwed = useAppSelector(selectCalculatedPaymentsOwed);
	const transactions = useAppSelector(selectTransactions);

	// Payment calculation logic----------------------------
	useEffect(() => {
		if (users.length === 0) {
			// Clear the calculated payments when there are no users
			dispatch(setCalculatedPaymentsOwed([]));
			return;
		}

		if (groupPurchases.length === 0 && transactions.length === 0) {
			// Clear the calculated payments when there are no purchases AND no transactions
			dispatch(setCalculatedPaymentsOwed([]));
			return;
		}

		const numUsersInGroup = users.length;
		const debtsFromPurchases: CalculatedPaymentOwed[] = [];

		for (const purchase of groupPurchases) {
			if (purchase.split_type === 'Custom' && purchase.splits) {
				purchase.splits.forEach(s => {
					if (s.member_id !== purchase.purchase_id) {
						debtsFromPurchases.push({
							sender_id: s.member_id,
							receiver_id: purchase.purchase_id,
							amount: s.amount,
						});
					}
				});
			} else {
				const costPerPerson = purchase.cost / numUsersInGroup;
				for (const user of users) {
				if (user._id !== purchase.purchase_id) {
					debtsFromPurchases.push({
					sender_id: user._id,
					receiver_id: purchase.purchase_id,
					amount: costPerPerson,
					});
				}
				}
			}
		}
		const payments = transactions.map((t) => ({
			sender_id: t.sender_id,
			receiver_id: t.receiver_id,
			amount: -t.amount,
		}));
		const combinedDebts = [...debtsFromPurchases, ...payments];

		dispatch(setCalculatedPaymentsOwed(combinedDebts));
	}, [groupPurchases, users, dispatch, transactions]);
	// -------------------------------------------------------

	const { youOwe, owesYou: owesYouList } = calculateNetDebts(calculatedPaymentOwed ?? [], activeUserId ?? '');

	const totalOwedToYou = owesYouList.reduce((sum, entry) => sum + entry.amount, 0);
	const totalYouOwe = youOwe.reduce((sum, entry) => sum + entry.amount, 0);
	const netBalance = totalOwedToYou - totalYouOwe;

	function getUsersNameFromId(userId: string) {
		const user = users.find((user) => user._id === userId);
		if (user && user._id === activeUserId) {
			return `${user.firstName} ${user.lastName} (You)`;
		}
		return user ? `${user.firstName} ${user.lastName}` : 'Unknown User';
	}

	function getInitialsFromId(userId: string): string {
		const user = users.find((user) => user._id === userId);
		if (!user) return '??';
		const firstInitial = user.firstName?.[0] ?? '';
		const lastInitial = user.lastName?.[0] ?? '';
		return (firstInitial + lastInitial).toUpperCase();
	}

	const [logPaymentForm, setLogPaymentForm] = useState(false);
	const handleLogPayment = () => {
		setLogPaymentForm(true);
	};
	const cancelLogPayment = () => {
		setLogPaymentForm(false);
	};

	const [showOwesYou, setShowOwesYou] = useState(true);

	return (
		<div className={logPaymentForm 
			? "h-full bg-white rounded-2xl shadow-sm border border-gray-100" 
			: "h-full bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col"}>
			{logPaymentForm ? (
				<div className="flex flex-col h-full">
					<div className="flex justify-end flex-shrink-0 p-4">
						<button 
							onClick={cancelLogPayment} 
							className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
						>
							Cancel
						</button>
					</div>
					<div className="flex-1 min-h-0">
						<PaymentLogEditor onClose={() => setLogPaymentForm(false)} />
					</div>
				</div>
			) : (
				<div className="flex flex-col h-full">
					{/* Header with Log Payment Button */}
					<div className="flex justify-between items-center p-6 flex-shrink-0">
						<h2 className="text-xl font-bold text-gray-900">Payment Balance</h2>
						<button 
							onClick={handleLogPayment}
							className="flex items-center gap-2 px-4 py-2 bg-sage text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
						>
							<PlusIcon size={16} />
							Log Payment
						</button>
					</div>

					{/* Summary Cards */}
					<div className="px-6 pb-6 flex-shrink-0">
						<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
							<div className="bg-green-50 border border-green-200 rounded-xl p-4">
								<div className="flex items-center gap-2 mb-2">
									<ArrowDownIcon size={20} className="text-green-600" />
									<span className="text-sm font-medium text-green-700">Owed to you</span>
								</div>
								<div className="text-2xl font-bold text-green-600">
									${formatNumber(totalOwedToYou)}
								</div>
							</div>
							
							<div className="bg-red-50 border border-red-200 rounded-xl p-4">
								<div className="flex items-center gap-2 mb-2">
									<ArrowUpIcon size={20} className="text-red-600" />
									<span className="text-sm font-medium text-red-700">You owe</span>
								</div>
								<div className="text-2xl font-bold text-red-600">
									${formatNumber(totalYouOwe)}
								</div>
							</div>
							
							<div className={`border rounded-xl p-4 ${netBalance >= 0 ? 'bg-blue-50 border-blue-200' : 'bg-orange-50 border-orange-200'}`}>
								<div className="text-sm font-medium text-gray-700 mb-2">Net Balance</div>
								<div className={`text-2xl font-bold ${netBalance >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
								{netBalance >= 0 ? '' : '-'}${formatNumber(Math.abs(netBalance))}
								</div>
								<div className={`text-xs ${netBalance >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
									{netBalance >= 0 ? 'You\'re ahead' : 'You owe more'}
								</div>
							</div>
						</div>
					</div>

					{/* Toggle Buttons */}
					<div className="px-6 pb-4 flex-shrink-0">
						<div className="flex gap-2">
							<button
								onClick={() => setShowOwesYou(true)}
								className={`px-4 py-2 rounded-lg font-medium transition-colors ${
									showOwesYou 
										? 'bg-sage text-white' 
										: 'bg-gray-100 text-gray-600 hover:bg-gray-200'
								}`}
							>
								Owes You ({owesYouList.length})
							</button>
							<button
								onClick={() => setShowOwesYou(false)}
								className={`px-4 py-2 rounded-lg font-medium transition-colors ${
									!showOwesYou 
										? 'bg-sage text-white' 
										: 'bg-gray-100 text-gray-600 hover:bg-gray-200'
								}`}
							>
								You Owe ({youOwe.length})
							</button>
						</div>
					</div>

					{/* Payment List - Scrollable */}
					<div className="flex-1 overflow-y-auto px-6 pb-6">
						<div className="space-y-3">
							{showOwesYou ? (
								owesYouList.length > 0 ? (
									owesYouList.map((o) => (
										<div key={`owesYou-${o.user_id}`} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
											<TextAvatar text={getInitialsFromId(o.user_id)} color="lightcyan" />
											<div className="flex-1">
												<div className="font-medium text-gray-900">
													{getUsersNameFromId(o.user_id)}
												</div>
												<div className="text-sm text-gray-500">
													Owes you money
												</div>
											</div>
											<div className="text-lg font-bold text-green-600">
												${formatNumber(o.amount)}
											</div>
										</div>
									))
								) : (
									<div className="text-center py-8">
										<div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
											<ArrowUpIcon size={24} className="text-gray-400" />
										</div>
										<p className="text-gray-500 font-medium">Nobody currently owes you money</p>
									</div>
								)
							) : (
								youOwe.length > 0 ? (
									youOwe.map((o) => (
										<div key={`youOwe-${o.user_id}`} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
											<TextAvatar text={getInitialsFromId(o.user_id)} color="lightcyan" />
											<div className="flex-1">
												<div className="font-medium text-gray-900">
													{getUsersNameFromId(o.user_id)}
												</div>
												<div className="text-sm text-gray-500">
													You owe money
												</div>
											</div>
											<div className="text-lg font-bold text-red-600">
												${formatNumber(o.amount)}
											</div>
										</div>
									))
								) : (
									<div className="text-center py-8">
										<div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
											<ArrowDownIcon size={24} className="text-gray-400" />
										</div>
										<p className="text-gray-500 font-medium">You don't currently owe anyone money</p>
									</div>
								)
							)}
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
