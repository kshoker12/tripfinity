import React, { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectTransactions, selectUsers } from '~/store/selectors/appSelectors';
// import users from '../../../data/user.json';
import calculatedPaymentOwed from '../../../data/calculatedPaymentOwed2.json';
import ButtonGroup from '~/components/shared/ButtonGroup';
import TextAvatar from '~/components/shared/TextAvatar';
import transactions from '../../../data/transaction2.json';
import type { Transaction } from '~/types/budgetTypes';
import { format } from 'date-fns';

export default function History() {
	const activeUser = useAppSelector(selectActiveUser);

	const transactions = useAppSelector(selectTransactions);

	const users = useAppSelector(selectUsers);

	function getUsersNameFromId(userId: string) {
		const user = users.find((user) => user._id === userId);
		if (user && user._id === activeUser) {
			return `${user.firstName} ${user.lastName} (You)`;
		}
		return user ? `${user.firstName} ${user.lastName}` : 'Unknown User';
	}

	const personalTransactions: Transaction[] = useMemo(() => {
		return transactions.filter((transaction) => transaction.receiver_id === activeUser || transaction.sender_id === activeUser);
	}, [transactions, activeUser]);

	return (
		<div className="grow flex-column gap-7 px-10 py-7 rounded-3xl panel-shadow text-xl">
			{personalTransactions.length === 0 && <div className="flex justify-center items-center text-gray-600 py-4">No payments logged.</div>}
			{[...personalTransactions].reverse().map((pt: Transaction) => (
				<div className="flex rounded-4xl control-shadow">
					<div className="flex-column w-1/3 items-center justify-center text-lg overflow-hidden">
						<p>{format(new Date(pt.date), 'MMMM d, yyyy')}</p>
					</div>
					<div className="flex-column gap-1 w-full px-6 pt-4 pb-5 bg-light-sage/60 rounded-r-4xl">
						{pt.receiver_id === activeUser && (
							<p>
								{getUsersNameFromId(pt.sender_id)} paid {getUsersNameFromId(activeUser)} ${pt.amount} via {pt.method}
							</p>
						)}
						{pt.receiver_id !== activeUser && (
							<p>
								{getUsersNameFromId(activeUser)} paid {getUsersNameFromId(pt.receiver_id)} ${pt.amount} via {pt.method}
							</p>
						)}
					</div>
				</div>
			))}
		</div>
	);
}
