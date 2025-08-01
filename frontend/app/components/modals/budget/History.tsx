import { useMemo, useState } from 'react';
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectTransactions } from '~/store/selectors/budgetSelectors';
import type { CalculatedPaymentOwed, Transaction } from '~/types/budgetTypes';
import { format } from 'date-fns';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { ArrowUpIcon, ArrowDownIcon, CalendarIcon, CreditCardIcon } from 'lucide-react';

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

	// Calculate total received and sent
	const totalReceived = personalTransactions
		.filter(t => t.receiver_id === activeUserId)
		.reduce((sum, t) => sum + t.amount, 0);
	
	const totalSent = personalTransactions
		.filter(t => t.sender_id === activeUserId)
		.reduce((sum, t) => sum + t.amount, 0);

	return (
		<div className="h-full bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col">
			<div className="flex flex-col h-full">
				{/* Header */}
				<div className="p-6 flex-shrink-0">
					<h2 className="text-xl font-bold text-gray-900">Payment History</h2>
				</div>

				{/* Summary Cards */}
				<div className="px-6 pb-6 flex-shrink-0">
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<div className="bg-green-50 border border-green-200 rounded-xl p-4">
							<div className="flex items-center gap-2 mb-2">
								<ArrowDownIcon size={20} className="text-green-600" />
								<span className="text-sm font-medium text-green-700">Total Received</span>
							</div>
							<div className="text-2xl font-bold text-green-600">
								${formatNumber(totalReceived)}
							</div>
						</div>
						
						<div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
							<div className="flex items-center gap-2 mb-2">
								<ArrowUpIcon size={20} className="text-blue-600" />
								<span className="text-sm font-medium text-blue-700">Total Sent</span>
							</div>
							<div className="text-2xl font-bold text-blue-600">
								${formatNumber(totalSent)}
							</div>
						</div>
					</div>
				</div>

				{/* Transactions List - Scrollable */}
				<div className="flex-1 overflow-y-auto px-6 pb-6">
					<div className="space-y-4">
						{personalTransactions.length === 0 ? (
							<div className="text-center py-12">
								<div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
									<CreditCardIcon size={32} className="text-gray-400" />
								</div>
								<h3 className="text-lg font-semibold text-gray-700 mb-2">No payment history</h3>
								<p className="text-gray-500">Payments you send or receive will appear here</p>
							</div>
						) : (
							[...personalTransactions].reverse().map((pt: Transaction) => (
								<div key={pt._id} className="bg-gray-50 border border-gray-100 rounded-xl p-4 hover:shadow-sm transition-shadow">
									<div className="flex items-start gap-4">
										<div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
											pt.receiver_id === activeUserId 
												? 'bg-green-100' 
												: 'bg-blue-100'
										}`}>
											{pt.receiver_id === activeUserId ? (
												<ArrowDownIcon size={20} className="text-green-600" />
											) : (
												<ArrowUpIcon size={20} className="text-blue-600" />
											)}
										</div>
										<div className="flex-1 min-w-0">
											<div className="flex items-start justify-between gap-4 mb-2">
												<div>
													{pt.receiver_id === activeUserId ? (
														<div className="font-semibold text-gray-900">
															Received from {getUsersNameFromId(pt.sender_id)}
														</div>
													) : (
														<div className="font-semibold text-gray-900">
															Sent to {getUsersNameFromId(pt.receiver_id)}
														</div>
													)}
												</div>
												<div className={`text-xl font-bold ${
													pt.receiver_id === activeUserId 
														? 'text-green-600' 
														: 'text-blue-600'
												}`}>
													${formatNumber(pt.amount)}
												</div>
											</div>
											<div className="flex items-center gap-4 text-sm text-gray-500">
												<div className="flex items-center gap-1">
													<CalendarIcon size={14} />
													{format(new Date(pt.date), 'MMM d, yyyy')}
												</div>
												<div className="flex items-center gap-1">
													<CreditCardIcon size={14} />
													{pt.method}
												</div>
											</div>
										</div>
									</div>
								</div>
							))
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
