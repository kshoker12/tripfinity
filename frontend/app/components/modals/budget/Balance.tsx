import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectCalculatedPaymentsOwed, selectGroupPurchases, selectTransactions, selectUsers } from '~/store/selectors/appSelectors';
import ButtonGroup from '~/components/shared/ButtonGroup';
import TextAvatar from '~/components/shared/TextAvatar';
import PaymentLogEditor from './PaymentLogEditor';
import { setCalculatedPaymentsOwed } from '~/store/slices/budgetSlice';

function calculateNetDebts(rawDebts: any, activeUser: number) {
	const balances = new Map<number, number>();

	for (const debt of rawDebts) {
		const { senderId, receiverId, amount } = debt;

		if (senderId === activeUser) {
			balances.set(receiverId, (balances.get(receiverId) ?? 0) - amount);
		} else if (receiverId === activeUser) {
			balances.set(senderId, (balances.get(senderId) ?? 0) + amount);
		}
	}

	const youOwe = [];
	const owesYou = [];

	for (const [otherUserId, balance] of balances.entries()) {
		if (balance > 0) {
			owesYou.push({ userId: otherUserId, amount: balance });
		} else if (balance < 0) {
			youOwe.push({ userId: otherUserId, amount: -balance });
		}
	}

	return { youOwe, owesYou };
}

export default function Balance() {
	const activeUser = useAppSelector(selectActiveUser);
	const users = useAppSelector(selectUsers);
	const groupPurchases = useAppSelector(selectGroupPurchases);
	const dispatch = useAppDispatch();
	const calculatedPaymentOwed = useAppSelector(selectCalculatedPaymentsOwed);
	const transactions = useAppSelector(selectTransactions);

	// Payment calculation logic----------------------------
	useEffect(() => {
		if (groupPurchases.length === 0 || users.length === 0) return;

		const numUsersInGroup = users.length;
		const debtsFromPurchases = [];

		for (const purchase of groupPurchases) {
			const costPerPerson = purchase.cost / numUsersInGroup;
			for (const user of users) {
				if (user._id !== purchase.purchaserId) {
					debtsFromPurchases.push({
						senderId: user._id,
						receiverId: purchase.purchaserId,
						amount: costPerPerson,
					});
				}
			}
		}
		const payments = transactions.map((t) => ({
			senderId: t.senderId,
			receiverId: t.receiverId,
			amount: -t.amount,
		}));
		const combinedDebts = [...debtsFromPurchases, ...payments];

		dispatch(setCalculatedPaymentsOwed(combinedDebts));
	}, [groupPurchases, users, dispatch]);
	// -------------------------------------------------------

	const { youOwe, owesYou: owesYouList } = calculateNetDebts(calculatedPaymentOwed ?? [], activeUser ?? -1);

	const totalOwedToYou = owesYouList.reduce((sum, entry) => sum + entry.amount, 0);
	const totalYouOwe = youOwe.reduce((sum, entry) => sum + entry.amount, 0);
	const netBalance = totalOwedToYou - totalYouOwe;

	function getUsersNameFromId(userId: string) {
		const user = users.find((user) => user._id === userId);
		if (user && user._id === activeUser) {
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
		<div className="grow flex-column gap-7 px-10 py-7 rounded-3xl panel-shadow text-xl">
			{logPaymentForm ? (
				<div className="flex justify-end">
					<div className="w-fit rounded-full border-sage border-[2px] control-shadow bg-sage text-white transition-all">
						<button onClick={cancelLogPayment} className="px-3.5 py-1 font-medium">
							<span className="whitespace-nowrap">Cancel</span>
						</button>
					</div>
				</div>
			) : (
				<div className="flex justify-end">
					<div className="w-fit rounded-full border-sage border-[2px] control-shadow bg-sage text-white transition-all">
						<button onClick={handleLogPayment} className="px-3.5 py-1 font-medium">
							<span className="whitespace-nowrap">Log Payment</span>
						</button>
					</div>
				</div>
			)}
			{logPaymentForm ? (
				<PaymentLogEditor onClose={() => setLogPaymentForm(false)} />
			) : (
				<>
					<div className="flex gap-10 h-10">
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
					<div className="grow flex-column gap-5">
						{showOwesYou
							? owesYouList.map((o) => (
									<div key={`owesYou-${o.userId}`} className="flex gap-5 items-center">
										<TextAvatar text={getInitialsFromId(o.userId)} color="lightcyan" />
										<div className="px-4 py-2 rounded-2xl control-shadow">
											{getUsersNameFromId(o.userId)} Owes you ${o.amount.toFixed(2)}
										</div>
									</div>
							  ))
							: youOwe.map((o) => (
									<div key={`youOwe-${o.userId}`} className="flex gap-5 items-center">
										<TextAvatar text={getInitialsFromId(o.userId)} color="lightcyan" />
										<div className="px-4 py-2 rounded-2xl control-shadow">
											You owe {getUsersNameFromId(o.userId)} ${o.amount.toFixed(2)}
										</div>
									</div>
							  ))}
					</div>
					<div className="flex gap-5">
						<div className="w-fit px-5 py-3 rounded-2xl control-shadow border border-slate-200 bg-white flex gap-6 items-center">
							<div>
								<span className="font-semibold">Owed to you: </span>
								<span className="text-green-600">${totalOwedToYou.toFixed(2)}</span>
							</div>
						</div>
						<div className="w-fit px-5 py-3 rounded-2xl control-shadow border border-slate-200 bg-white flex gap-6 items-center">
							<div>
								<span className="font-semibold">You owe: </span>
								<span className="text-red-600">${totalYouOwe.toFixed(2)}</span>
							</div>
						</div>
					</div>
				</>
			)}
		</div>
	);
}
