import { useState } from 'react';
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectTransactions } from '~/store/selectors/budgetSelectors';
import { selectGroupPurchases } from '~/store/selectors/budgetSelectors';
import ExpenseEditor from './ExpenseEditor';
import { format } from 'date-fns';
import type { Transaction } from '~/types/budgetTypes';
import { selectUserProfile } from '~/store/selectors/userSelector';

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
			return `${user.firstName} ${user.lastName} (You)`;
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

	return (
		<div className="grow flex-column gap-7 px-10 py-7 rounded-3xl panel-shadow text-xl whitespace-nowrap">
			{showEditor ? (
					<div className="flex justify-end">
						<div className="w-fit rounded-full border-sage border-[2px] control-shadow bg-sage text-white transition-all">
							<button onClick={cancelAddGroupExpense} className="px-3.5 py-1 font-medium">
								<span className="whitespace-nowrap">Cancel</span>
							</button>
						</div>
					</div>
				) : (
					<div className="flex justify-end">
						<div className="w-fit rounded-full border-sage border-[2px] control-shadow bg-sage text-white transition-all">
							<button onClick={handleAddGroupExpense} className="px-3.5 py-1 font-medium">
								<span className="whitespace-nowrap">+ Add Group Expense</span>
							</button>
						</div>
					</div>
				)}
			<div className="flex-column flex-1 overflow-y-scroll gap-5 p-2">
				
				{showEditor ? (
					<ExpenseEditor onClose={() => setShowEditor(false)} />
				) : (
					<>
						{groupPurchases.length === 0 && <div className="flex justify-center items-center text-gray-600 py-4">No group expenses for trip.</div>}
						{[...groupPurchases].reverse().map((purchase) => (
							<div className="flex rounded-4xl control-shadow">
								<div className="flex-column w-1/3 items-center justify-center text-lg overflow-hidden">
									<p>{format(new Date(purchase.date), 'MMMM d, yyyy')}</p>
								</div>
								<div className="flex-column flex-1 px-6 pt-4 pb-5 bg-light-sage/60 rounded-r-4xl">
									<p>
										{getUsersNameFromId(purchase.purchase_id)} paid ${purchase.cost} for {purchase.description}
									</p>
								</div>
							</div>
						))}
					</>
				)}
			</div>
		</div>
	);
}
