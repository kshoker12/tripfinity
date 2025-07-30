import { useState } from 'react';
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectTransactions } from '~/store/selectors/budgetSelectors';
import { selectGroupPurchases } from '~/store/selectors/budgetSelectors';
import ExpenseEditor from './ExpenseEditor';
import { format } from 'date-fns';
import type { Transaction } from '~/types/budgetTypes';
import { selectUserProfile } from '~/store/selectors/userSelector';

const formatNumber = (num: number): string => {
	return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export default function Expenses() {
	const { members: users } = useAppSelector(selectTrip)!;
	const activeUserId = useAppSelector(selectUserProfile)!._id;

	const [showEditor, setShowEditor] = useState(false);
	const transactions = useAppSelector(selectTransactions);

	const personalPaymentHistory: Transaction[] = transactions.filter((transaction) => {
		return (transaction.receiver_id === activeUserId || transaction.sender_id === activeUserId);
	});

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

	const handleAddGroupExpense = () => {
		setShowEditor(true);
	};
	const cancelAddGroupExpense = () => {
		setShowEditor(false);
	};

	const groupPurchases = useAppSelector(selectGroupPurchases);

	// Calculate total group expenses
	const totalGroupExpenses = groupPurchases.reduce((sum, purchase) => sum + purchase.cost, 0);

	return (
		<div className="grow flex-column gap-4 sm:gap-7 px-4 sm:px-6 lg:px-10 py-4 sm:py-7 rounded-2xl sm:rounded-3xl panel-shadow text-base sm:text-lg lg:text-xl">
			{showEditor ? (
				<div className="flex flex-col h-full">
					<div className="flex justify-end flex-shrink-0">
						<div className="w-fit rounded-full border-sage border-[2px] control-shadow bg-sage text-white transition-all">
							<button onClick={cancelAddGroupExpense} className="px-3 sm:px-3.5 py-1 font-medium text-sm sm:text-base">
								<span className="whitespace-nowrap">Cancel</span>
							</button>
						</div>
					</div>
					<div className="flex-1 min-h-0">
						<ExpenseEditor onClose={() => setShowEditor(false)} />
					</div>
				</div>
			) : (
				<>
					<div className="flex justify-between items-center">
						{/* Total Group Expenses */}
						<div className="px-4 py-2 bg-green-50 rounded-2xl border border-green-200">
							<span className="text-green-700 font-medium text-sm sm:text-base">
								Total Group Expenses: <span className="font-bold">${formatNumber(totalGroupExpenses)}</span>
							</span>
						</div>
						
						<div className="w-fit rounded-full border-sage border-[2px] control-shadow bg-sage text-white transition-all">
							<button onClick={handleAddGroupExpense} className="px-3 sm:px-3.5 py-1 font-medium text-sm sm:text-base">
								<span className="whitespace-nowrap">+ Add Group Expense</span>
							</button>
						</div>
					</div>
					<div className="flex-1 overflow-y-auto">
						<div className="flex-column gap-3 sm:gap-5 p-2">
							{groupPurchases.length === 0 && <div className="flex justify-center items-center text-gray-600 py-4 text-sm sm:text-base">No group expenses for trip.</div>}
							{[...groupPurchases].reverse().map((purchase) => (
								<div key={purchase._id} className="flex flex-col sm:flex-row rounded-2xl sm:rounded-4xl control-shadow">
									<div className="flex-column w-full sm:w-1/3 items-center justify-center text-sm sm:text-lg overflow-hidden p-2 sm:p-0">
										<p className="text-center">{format(new Date(purchase.date), 'MMMM d, yyyy')}</p>
									</div>
									<div className="flex-column flex-1 px-3 sm:px-6 pt-2 sm:pt-4 pb-3 sm:pb-5 bg-light-sage/60 rounded-b-2xl sm:rounded-r-4xl sm:rounded-bl-none">
										<p className="text-sm sm:text-base break-words">
											{getUsersNameFromId(purchase.purchase_id)} paid ${purchase.cost} for {purchase.description}
										</p>
									</div>
								</div>
							))}
						</div>
					</div>
				</>
			)}
		</div>
	);
}
