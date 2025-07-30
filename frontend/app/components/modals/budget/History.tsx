import { useMemo, useState } from 'react';
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectTransactions } from '~/store/selectors/budgetSelectors';
import type { CalculatedPaymentOwed, Transaction } from '~/types/budgetTypes';
import { format } from 'date-fns';
import { selectUserProfile } from '~/store/selectors/userSelector';

const formatNumber = (num: number): string => {
	return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export default function History() {
	const { members: users } = useAppSelector(selectTrip)!;
	const activeUserId = useAppSelector(selectUserProfile)!._id;
	const transactions = useAppSelector(selectTransactions);

	const paymentsOwedToYou: CalculatedPaymentOwed[] = [];

	function getUsersNameFromId(userId: string) {
		const user = users.find((user) => user._id === userId);
		if (user && user._id === activeUserId) {
			return (
				<>
					{user.firstName} {user.lastName} <strong>(You)</strong>
				</>
			);
		}
		return user ? `${user.firstName} ${user.lastName}` : 'Unknown User';
	}

	const personalTransactions: Transaction[] = useMemo(() => {
		return transactions.filter((transaction) => transaction.receiver_id === activeUserId || transaction.sender_id === activeUserId);
	}, [transactions, activeUserId]);

	return (
		<div className="grow px-4 sm:px-6 lg:px-10 py-4 sm:py-7 rounded-2xl sm:rounded-3xl panel-shadow text-base sm:text-lg lg:text-xl">
			<div className="flex-column gap-4 sm:gap-7 h-full overflow-y-scroll p-2 sm:p-4">
				{personalTransactions.length === 0 && <div className="flex justify-center items-center text-gray-600 py-4 text-sm sm:text-base">No payments logged.</div>}
				{[...personalTransactions].reverse().map((pt: Transaction) => (
					<div key={pt._id} className="flex flex-col sm:flex-row rounded-2xl sm:rounded-4xl control-shadow">
						<div className="flex-column w-full sm:w-1/3 items-center justify-center text-sm sm:text-lg overflow-hidden p-2 sm:p-0">
							<p className="text-center">{format(new Date(pt.date), 'MMMM d, yyyy')}</p>
						</div>
						<div className="flex-column gap-1 w-full px-3 sm:px-6 pt-2 sm:pt-4 pb-3 sm:pb-5 bg-light-sage/60 rounded-b-2xl sm:rounded-r-4xl sm:rounded-bl-none">
							{pt.receiver_id === activeUserId && (
								<p className="text-sm sm:text-base break-words">
									{getUsersNameFromId(pt.sender_id)} paid {getUsersNameFromId(activeUserId)} ${formatNumber(pt.amount)} via {pt.method}
								</p>
							)}
							{pt.receiver_id !== activeUserId && (
								<p className="text-sm sm:text-base break-words">
									{getUsersNameFromId(activeUserId)} paid {getUsersNameFromId(pt.receiver_id)} ${formatNumber(pt.amount)} via {pt.method}
								</p>
							)}
						</div>
					</div>
				))}	
			</div>
		</div>
	);
}
