import { useMemo, useState } from 'react';
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectTransactions } from '~/store/selectors/budgetSelectors';
import type { CalculatedPaymentOwed, Transaction } from '~/types/budgetTypes';
import { format } from 'date-fns';
import { selectUserProfile } from '~/store/selectors/userSelector';

export default function History() {
	const { members: users } = useAppSelector(selectTrip)!;
	const activeUserId = useAppSelector(selectUserProfile)!._id;
	const transactions = useAppSelector(selectTransactions);

	const paymentsOwedToYou: CalculatedPaymentOwed[] = [];

	function getUsersNameFromId(userId: string) {
		const user = users.find((user) => user._id === userId);
		if (user && user._id === activeUserId) {
			return `${user.firstName} ${user.lastName} (You)`;
		}
		return user ? `${user.firstName} ${user.lastName}` : 'Unknown User';
	}

	const personalTransactions: Transaction[] = useMemo(() => {
		return transactions.filter((transaction) => transaction.receiver_id === activeUserId || transaction.sender_id === activeUserId);
	}, [transactions, activeUserId]);

	return (
		<div className="grow px-10 py-7 rounded-3xl panel-shadow text-xl">
			<div className="flex-column gap-7 h-full overflow-y-scroll p-4">
				{personalTransactions.length === 0 && <div className="flex justify-center items-center text-gray-600 py-4">No payments logged.</div>}
				{[...personalTransactions].reverse().map((pt: Transaction) => (
					<div className="flex rounded-4xl control-shadow">
						<div className="flex-column w-1/3 items-center justify-center text-lg overflow-hidden">
							<p>{format(new Date(pt.date), 'MMMM d, yyyy')}</p>
						</div>
						<div className="flex-column gap-1 w-full px-6 pt-4 pb-5 bg-light-sage/60 rounded-r-4xl">
							{pt.receiver_id === activeUserId && (
								<p>
									{getUsersNameFromId(pt.sender_id)} paid {getUsersNameFromId(activeUserId)} ${pt.amount} via {pt.method}
								</p>
							)}
							{pt.receiver_id !== activeUserId && (
								<p>
									{getUsersNameFromId(activeUserId)} paid {getUsersNameFromId(pt.receiver_id)} ${pt.amount} via {pt.method}
								</p>
							)}
						</div>
					</div>
				))}	
			</div>
		</div>
	);
}
