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
			? "grow flex-column h-full rounded-2xl sm:rounded-3xl panel-shadow" 
			: "grow flex-column gap-4 sm:gap-7 px-4 sm:px-6 lg:px-10 py-4 sm:py-7 rounded-2xl sm:rounded-3xl panel-shadow text-base sm:text-lg lg:text-xl"}>
			{logPaymentForm ? (
				<div className="flex flex-col h-full">
					<div className="flex justify-end flex-shrink-0 px-4 sm:px-6 lg:px-10 pt-4 sm:pt-7">
						<div className="w-fit rounded-full border-sage border-[2px] control-shadow bg-sage text-white transition-all">
							<button onClick={cancelLogPayment} className="px-3 sm:px-3.5 py-1 font-medium text-sm sm:text-base">
								<span className="whitespace-nowrap">Cancel</span>
							</button>
						</div>
					</div>
					<div className="flex-1 min-h-0">
						<PaymentLogEditor onClose={() => setLogPaymentForm(false)} />
					</div>
				</div>
			) : (
				<>
					<div className="flex justify-end">
						<div className="w-fit rounded-full border-sage border-[2px] control-shadow bg-sage text-white transition-all">
							<button onClick={handleLogPayment} className="px-3 sm:px-3.5 py-1 font-medium text-sm sm:text-base">
								<span className="whitespace-nowrap">Log Payment</span>
							</button>
						</div>
					</div>
					<div className="flex gap-4 sm:gap-10 h-8 sm:h-10">
						<ButtonGroup
							titles={{
								'Owes You': true,
								'You owe': false,
							}}
							selectedItems={[showOwesYou]}
							setSelectedItems={(items) => setShowOwesYou(items[0])}
							singleSelection
						/>
					</div>
					<div className="grow flex-column gap-3 sm:gap-5">
						{showOwesYou
							? owesYouList.length > 0
								? owesYouList.map((o) => (
										<div key={`owesYou-${o.user_id}`} className="flex gap-3 sm:gap-5 items-center">
											<TextAvatar text={getInitialsFromId(o.user_id)} color="lightcyan" />
											<div className="px-3 sm:px-4 py-2 rounded-xl sm:rounded-2xl control-shadow text-sm sm:text-base">
												{getUsersNameFromId(o.user_id)} Owes you ${formatNumber(o.amount)}
											</div>
										</div>
								  ))
								: <div className="flex justify-center items-center py-8">
										<div className="text-gray-500 text-sm sm:text-base text-center">
											Nobody currently owes you money.
										</div>
								  </div>
							: youOwe.length > 0
								? youOwe.map((o) => (
										<div key={`youOwe-${o.user_id}`} className="flex gap-3 sm:gap-5 items-center">
											<TextAvatar text={getInitialsFromId(o.user_id)} color="lightcyan" />
											<div className="px-3 sm:px-4 py-2 rounded-xl sm:rounded-2xl control-shadow text-sm sm:text-base">
												You owe {getUsersNameFromId(o.user_id)} ${formatNumber(o.amount)}
											</div>
										</div>
								  ))
								: <div className="flex justify-center items-center py-8">
										<div className="text-gray-500 text-sm sm:text-base text-center">
											You don't currently owe anyone money.
										</div>
								  </div>}
					</div>
					<div className="flex flex-col sm:flex-row gap-3 sm:gap-5">
						<div className="w-full sm:w-fit px-3 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl control-shadow border border-slate-200 bg-white flex gap-3 sm:gap-6 items-center">
							<div className="text-sm sm:text-base">
								<span className="font-semibold">Owed to you: </span>
								<span className="text-green-600">${formatNumber(totalOwedToYou)}</span>
							</div>
						</div>
						<div className="w-full sm:w-fit px-3 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl control-shadow border border-slate-200 bg-white flex gap-3 sm:gap-6 items-center">
							<div className="text-sm sm:text-base">
								<span className="font-semibold">You owe: </span>
								<span className="text-red-600">${formatNumber(totalYouOwe)}</span>
							</div>
						</div>
					</div>
				</>
			)}
		</div>
	);
}
