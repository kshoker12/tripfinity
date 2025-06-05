import React, { useState } from 'react';
import Balance from './Balance';
import History from './History';
import LogPayment from './LogPayment';
import AddExpense from './AddExpense';

export default function BudgetModal() {
	const [buttonSelected, setButtonSelect] = useState('balance');

	const buttonClass = (key: string) => {
		return `px-4 py-2 rounded-md border border-gray-600 px-4 py-2 rounded-md cursor-pointer transition ${buttonSelected === key ? 'bg-gray-400 text white' : 'bg-transparent hover:bg-gray-200'}`;
	};

	const renderContent = () => {
		switch (buttonSelected) {
			case 'balance':
				return <Balance />;
			case 'history':
				return <History />;
			case 'log payment':
				return <LogPayment />;
			case 'add expense':
				return <AddExpense />;
		}
	};

	return (
		<div className="w-[calc(100vw-6rem)] h-[calc(100vh-10rem)] items-center mx-auto p-4">
			<div className=" w-full flex justify-between items-center mb-4">
				<div className="text-2xl font-bold border border-gray-600 px-4 py-2 rounded-md">Smart Split</div>
				<div className="flex space-x-2">
					<div className={buttonClass('balance')} onClick={() => setButtonSelect('balance')}>
						Balance
					</div>
					<div className={buttonClass('history')} onClick={() => setButtonSelect('history')}>
						History
					</div>
					<div className={buttonClass('log payment')} onClick={() => setButtonSelect('log payment')}>
						Log Payment
					</div>
					<div className={buttonClass('add expense')} onClick={() => setButtonSelect('add expense')}>
						+ Add Group Expense
					</div>
				</div>
			</div>
			<div className="bg-white p-4 rounded-md shadow">{renderContent()}</div>
		</div>
	);
}
