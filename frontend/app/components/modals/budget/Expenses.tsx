import { useState } from 'react';
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectTransactions } from '~/store/selectors/budgetSelectors';
import { selectGroupPurchases } from '~/store/selectors/budgetSelectors';
import ExpenseEditor from './ExpenseEditor';
import { format } from 'date-fns';
import type { Transaction } from '~/types/budgetTypes';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { PlusIcon, ReceiptIcon, CalendarIcon } from 'lucide-react';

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
		<div className="h-full bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col">
			{showEditor ? (
				<div className="flex flex-col h-full">
					<div className="flex justify-end flex-shrink-0 p-4">
						<button 
							onClick={cancelAddGroupExpense} 
							className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
						>
							Cancel
						</button>
					</div>
					<div className="flex-1 min-h-0">
						<ExpenseEditor onClose={() => setShowEditor(false)} />
					</div>
				</div>
			) : (
				<div className="flex flex-col h-full">
					{/* Header with Add Expense Button */}
					<div className="flex justify-between items-center p-6 flex-shrink-0">
						<h2 className="text-xl font-bold text-gray-900">Group Expenses</h2>
						<button 
							onClick={handleAddGroupExpense}
							className="flex items-center gap-2 px-4 py-2 bg-sage text-white rounded-lg hover:bg-emerald-600 transition-colors font-medium"
						>
							<PlusIcon size={16} />
							Add Group Expense
						</button>
					</div>

					{/* Summary Card */}
					<div className="px-6 pb-6 flex-shrink-0">
						<div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
							<div className="flex items-center gap-3">
								<div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
									<ReceiptIcon size={20} className="text-blue-600" />
								</div>
								<div>
									<div className="text-sm font-medium text-blue-700">Total Group Expenses</div>
									<div className="text-2xl font-bold text-blue-600">
										${formatNumber(totalGroupExpenses)}
									</div>
								</div>
							</div>
						</div>
					</div>

					{/* Expenses List - Scrollable */}
					<div className="flex-1 overflow-y-auto px-6 pb-6">
						<div className="space-y-4">
							{groupPurchases.length === 0 ? (
								<div className="text-center py-12">
									<div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
										<ReceiptIcon size={32} className="text-gray-400" />
									</div>
									<h3 className="text-lg font-semibold text-gray-700 mb-2">No group expenses yet</h3>
									<p className="text-gray-500 mb-4">Start tracking shared expenses for your trip</p>
									<button 
										onClick={handleAddGroupExpense}
										className="flex items-center gap-2 px-4 py-2 bg-sage text-white rounded-lg hover:bg-emerald-600 transition-colors font-medium mx-auto"
									>
										<PlusIcon size={16} />
										Add First Expense
									</button>
								</div>
							) : (
								[...groupPurchases].reverse().map((purchase) => (
									<div key={purchase._id} className="bg-gray-50 border border-gray-100 rounded-xl p-4 hover:shadow-sm transition-shadow">
										<div className="flex items-start gap-4">
											<div className="w-10 h-10 bg-sage/10 rounded-lg flex items-center justify-center flex-shrink-0">
												<ReceiptIcon size={20} className="text-sage" />
											</div>
											<div className="flex-1 min-w-0">
												<div className="flex items-start justify-between gap-4 mb-2">
													<h3 className="font-semibold text-gray-900 text-lg">
														{purchase.description}
													</h3>
													<div className="text-xl font-bold text-sage">
														${formatNumber(purchase.cost)}
													</div>
												</div>
												<div className="flex items-center gap-4 text-sm text-gray-500">
													<div className="flex items-center gap-1">
														<CalendarIcon size={14} />
														{format(new Date(purchase.date), 'MMM d, yyyy')}
													</div>
													<div>
														Paid by <span className="font-medium text-gray-700">{getUsersNameFromId(purchase.purchase_id)}</span>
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
			)}
		</div>
	);
}
