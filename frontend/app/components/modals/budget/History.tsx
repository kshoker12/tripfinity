import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectTransactions, selectUsers } from '~/store/selectors/appSelectors';
// import users from '../../../data/user.json';
import calculatedPaymentOwed from '../../../data/calculatedPaymentOwed2.json';
import ButtonGroup from '~/components/ButtonGroup';
import TextAvatar from '~/components/TextAvatar';
import transactions from '../../../data/transaction2.json';
import type { transaction } from '~/types/budgetTypes';
import { format } from 'date-fns';

export default function History() {
	const activeUser = useAppSelector(selectActiveUser);

	const transactions = useAppSelector(selectTransactions);

	const paymentsOwedToYou: { senderId: number; receiverId: number; amount: number }[] = [
		{
			senderId: 9999,
			receiverId: 8888,
			amount: 3.14,
		},
	];

	const users = useAppSelector(selectUsers);

	function getUsersNameFromId(userId: number) {
		const user = users.find((user) => user.id === userId);
		if (user && user.id === activeUser) {
			return `${user.firstname} ${user.lastname} (You)`;
		}
		return user ? `${user.firstname} ${user.lastname}` : 'Unknown User';
	}

	const paymentsYouOwe: { senderId: number; receiverId: number; amount: number }[] = [];

	const personalTransactions: transaction[] = [];

	transactions.map((transaction: transaction) => {
		if (transaction.receiverId === activeUser || transaction.senderId === activeUser) {
			personalTransactions.push(transaction);
		}
	});

	calculatedPaymentOwed.map((payment) => {
		if (payment.senderId == activeUser) {
			paymentsYouOwe.push(payment);
		}
		if (payment.receiverId == activeUser) {
			paymentsOwedToYou.push(payment);
		}
	});

	const [owesYou, setOwesYou] = useState(true);

	return (
        <div className="grow flex flex-col gap-7 px-10 py-7 rounded-3xl panel-shadow text-xl">
			{personalTransactions.length === 0 && 
				<div className='flex justify-center items-center text-gray-600 py-4'>
					No payments logged.
				</div>}
			{[...personalTransactions]
				.reverse()
				.map((pt: transaction) => (
				<div className="flex flex-row rounded-4xl control-shadow">
					<div className="flex flex-col w-1/3 items-center justify-center text-lg overflow-hidden">
						<p>{format(new Date(pt.date), 'MMMM d, yyyy')}</p>
					</div>
					<div className="flex flex-col gap-1 w-full px-6 pt-4 pb-5 bg-light-sage/60 rounded-r-4xl">
						{pt.receiverId === activeUser && (
							<p>
								{getUsersNameFromId(pt.senderId)} paid {getUsersNameFromId(activeUser)} ${pt.amount} via {pt.method}
							</p>
						)}
						{pt.receiverId !== activeUser && (
							<p>
								{getUsersNameFromId(activeUser)} paid {getUsersNameFromId(pt.receiverId)} ${pt.amount} via {pt.method}
							</p>
						)}
					</div>
				</div>
			))}
		</div>
	);
}
