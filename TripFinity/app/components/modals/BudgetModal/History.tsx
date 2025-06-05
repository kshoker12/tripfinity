import { Button } from '@mui/material';
import { useState } from 'react';

function History(props) {
	const { pageTitle } = props;

	const [owesYou, setOwesYou] = useState(true);
	const [historyView, setHistoryView] = useState('personalPaymentHistory');

	const examplePeopleOweYou = [
		{ name: 'Lionel Messi', firstName: 'Lionel', lastName: 'Messi' },
		{ name: 'JT Miller', firstName: 'JT', lastName: 'Miller' },
	];
	const examplePeopleYouOwe = [
		{ name: 'John Lennon', firstName: 'John', lastName: 'Lennon' },
		{ name: 'Elton John', firstName: 'Elton', lastName: 'John' },
	];
	const self = {
		name: 'John Doe (You)',
		firstName: 'John',
		lastName: 'Doe',
	};

	const transactions = [
		{ sender: examplePeopleOweYou[0], receiver: self, amount: 10.54, date: 'June 5, 2025' },
		{ sender: examplePeopleOweYou[1], receiver: self, amount: 20.23, date: 'June 3, 2025' },
		{ sender: self, receiver: examplePeopleYouOwe[0], amount: 100.57, date: 'June 1, 2025' },
		{ sender: self, receiver: examplePeopleOweYou[1], amount: 2.23, date: 'May 30, 2025' },
	];

	const groupExpenses = [
		{ purchaser: examplePeopleOweYou[0], date: 'May 20, 2025', amount: 1060.54, description: 'Plane tickets' },
		{ purchaser: examplePeopleOweYou[1], date: 'May 22, 2025', amount: 67.54, description: 'Dinner at Taco Bell' },
	];

	// TODO: Create a person class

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
					{transactions.map((transaction) => (
						<div className="flex space-x-2 mb-2">
							<div className="border rounded-2xl flex items-center justify-center text-sm font-medium px-4">{transaction.date}</div>
							<div className="border rounded-2xl px-4 py-2">
								{transaction.sender.name} paid {transaction.receiver.name} ${transaction.amount}
							</div>
						</div>
					))}
				</div>
			)}
			{historyView === 'groupExpenseView' && (
				<div className="border rounded-2xl px-4 py-2">
					{groupExpenses.map((expense) => (
						<div className={'flex space-x-2 mb-2'}>
							<div className="border rounded-2xl flex items-center justify-center text-sm font-medium px-4">{expense.date}</div>
							<div className="border rounded-2xl px-4 py-2">
								{expense.purchaser.name} {expense.amount} {expense.description}
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
}

export default History;
