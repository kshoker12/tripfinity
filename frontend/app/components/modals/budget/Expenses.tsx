import { useState } from 'react';
import transactions from '../../../data/transaction2.json';
import { useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectGroupPurchases, selectUsers } from '~/store/selectors/appSelectors';
import ExpenseEditor from './ExpenseEditor';
import { format } from 'date-fns';

export default function Expenses() {
	const [historyView, setHistoryView] = useState('personalPaymentHistory');

	const activeUser = useAppSelector(selectActiveUser);

	const [showEditor, setShowEditor] = useState(false);

	const personalPaymentHistory: { senderId: number; receiverId: number; amount: number; date: string; method: string }[] = [];

	transactions.map((transaction) => {
		if (transaction.receiverId === activeUser || transaction.senderId === activeUser) {
			personalPaymentHistory.push(transaction);
		}
	});

	const users = useAppSelector(selectUsers);

	function getUsersNameFromId(userId: string) {
		const user = users.find((user) => user._id === userId);
		if (user && user._id === activeUser) {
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
		<div className="grow flex flex-col gap-7 px-10 py-7 rounded-3xl panel-shadow text-xl whitespace-nowrap">
			<div className="flex flex-col gap-5">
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
				{showEditor ? (
					<ExpenseEditor onClose={() => setShowEditor(false)} />
				) : (
					<>
						{groupPurchases.length === 0 && <div className="flex justify-center items-center text-gray-600 py-4">No group expenses for trip.</div>}
						{[...groupPurchases].reverse().map((purchase) => (
							<div className="flex flex-row rounded-4xl control-shadow">
								<div className="flex flex-col w-1/3 items-center justify-center text-lg overflow-hidden">
									<p>{format(new Date(purchase.date), 'MMMM d, yyyy')}</p>
								</div>
								<div className="flex flex-col gap-1 w-full px-6 pt-4 pb-5 bg-light-sage/60 rounded-r-4xl">
									<p>
										{getUsersNameFromId(purchase.purchaserId)} paid ${purchase.cost} for {purchase.description}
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
