import { Button } from '@mui/material';
import { useState } from 'react';
import groupPurchase from '../../../data/groupPurchase2.json';
import transactions from '../../../data/transaction2.json';
import { useAppSelector } from '~/store/hooks';
import { selectActiveUser } from '~/store/selectors/appSelectors';

function History(props) {
	const { pageTitle } = props;

	const [owesYou, setOwesYou] = useState(true);
	const [historyView, setHistoryView] = useState('personalPaymentHistory');

    const activeUser = useAppSelector(selectActiveUser);

	// const examplePeopleOweYou = [
	// 	{ name: 'Lionel Messi', firstName: 'Lionel', lastName: 'Messi' },
	// 	{ name: 'JT Miller', firstName: 'JT', lastName: 'Miller' },
	// ];
	// const examplePeopleYouOwe = [
	// 	{ name: 'John Lennon', firstName: 'John', lastName: 'Lennon' },
	// 	{ name: 'Elton John', firstName: 'Elton', lastName: 'John' },
	// ];
	// const self = {
	// 	name: 'John Doe (You)',
	// 	firstName: 'John',
	// 	lastName: 'Doe',
	// };

	// const transactions = [
	// 	{ sender: examplePeopleOweYou[0], receiver: self, amount: 10.54, date: 'June 5, 2025' },
	// 	{ sender: examplePeopleOweYou[1], receiver: self, amount: 20.23, date: 'June 3, 2025' },
	// 	{ sender: self, receiver: examplePeopleYouOwe[0], amount: 100.57, date: 'June 1, 2025' },
	// 	{ sender: self, receiver: examplePeopleOweYou[1], amount: 2.23, date: 'May 30, 2025' },
	// ];

	// const groupExpenses = [
	// 	{ purchaser: examplePeopleOweYou[0], date: 'May 20, 2025', amount: 1060.54, description: 'Plane tickets' },
	// 	{ purchaser: examplePeopleOweYou[1], date: 'May 22, 2025', amount: 67.54, description: 'Dinner at Taco Bell' },
	// ];

	const personalPaymentHistory: { senderId: number; receiverId: number; amount: number; date: string; method: string}[] = []

    console.log("transactions", transactions);

    transactions.map((transaction) => {
        if (transaction.receiverId === activeUser || transaction.senderId === activeUser) {
            personalPaymentHistory.push(transaction);
        }
    })

    console.log("personalPaymentHistory", personalPaymentHistory);

	const buttonClass = (key: boolean) => {
		return `px-4 py-2 rounded-2xl border border-gray-400 px-4 py-2 cursor-pointer transition ${owesYou === key ? 'bg-gray-400 text white' : 'bg-transparent hover:bg-gray-200'}`;
	};

	return (
		<div className="rounded">
			<Button
				variant={historyView === 'personalPaymentHistory' ? 'contained' : 'outlined'}
				onClick={() => {
					setHistoryView('personalPaymentHistory');
				}}
				sx={{
					borderRadius: '1.5rem',
					px: 4,
					py: 1.5,
					width: 'fit-content',
					textTransform: 'none',
					borderColor: 'gray.400',
				}}
			>
				Your Payment History
			</Button>
			<Button
				variant={historyView === 'groupExpenseView' ? 'contained' : 'outlined'}
				onClick={() => {
					setHistoryView('groupExpenseView');
				}}
				sx={{
					borderRadius: '1.5rem',
					px: 4,
					py: 1.5,
					width: 'fit-content',
					textTransform: 'none',
					borderColor: 'gray.400',
				}}
			>
				Group Expenses
			</Button>
			{historyView === 'personalPaymentHistory' && (
				<div className="border rounded-2xl px-4 py-2">
					{personalPaymentHistory.map((payment) => (
						<div className={'flex space-x-2 mb-2'}>
							<div className="border rounded-2xl flex items-center justify-center text-sm font-medium px-4">{payment.date}</div>
							{payment.receiverId === activeUser && <div className="border rounded-2xl px-4 py-2">
								You paid {payment.receiverId} ${payment.amount} via {payment.method}
							</div>}
                            {payment.receiverId !== activeUser && <div className="border rounded-2xl px-4 py-2">
								{payment.senderId} paid you ${payment.amount} via {payment.method}
							</div>}
						</div>
					))}
				</div>
			)}
            {historyView === 'groupExpenseView' && (
				<div className="border rounded-2xl px-4 py-2">
					{groupPurchase.map((purchase) => (
						<div className="flex space-x-2 mb-2">
							<div className="border rounded-2xl flex items-center justify-center text-sm font-medium px-4">{purchase.date}</div>
							<div className="border rounded-2xl px-4 py-2">
								{purchase.purchaserId} paid ${purchase.cost} for {purchase.description}
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
}

export default History;
