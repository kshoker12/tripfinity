import React, { useState } from 'react';
import Balance from './Balance';
import History from './History';
import Expenses from './Expenses';
import PaymentLogEditor from './PaymentLogEditor';
import ExpenseEditor from './ExpenseEditor';
import PrimaryTextButton from '~/components/shared/PrimaryTextButton';
import ButtonGroup from '~/components/shared/ButtonGroup';
import SegmentedControl from '~/components/shared/SegmentedControl';

enum TabType {
	Expenses = 'expenses',
	Balance = 'balance',
	History = 'history',
}

enum BudgetEditor {
	LogPayment = 'logPayment',
	AddExpense = 'addExpense',
}

export default function BudgetModal() {
	const [selectedButton, setSelectedButton] = useState(TabType.Balance);
	const [selectedEditor, setSelectedEditor] = useState<BudgetEditor | null>(null);

	const renderContent = () => {
		switch (selectedButton) {
			case TabType.Balance:
				return <Balance />;
			case TabType.Expenses:
				return <Expenses />;
			case TabType.History:
				return <History />;
		}
	};

	const renderEditor = () => {
		switch (selectedEditor) {
			case BudgetEditor.LogPayment:
				return <PaymentLogEditor onClose={() => {}} />;
			case BudgetEditor.AddExpense:
				return <ExpenseEditor onClose={() => {}} />;
		}
	};

	return (
		<div className="flex-column mt-4 h-full overflow-y-auto">
			<div className="sticky z-500 top-0 flex-column px-20 bg-white">
				<div className="flex h-[3em] min-h-[3em] justify-between">
					<div className="flex items-center font-bold text-4xl">
						<h1>Smart Split</h1>
					</div>
					<div className="w-2/5 max-w-[500px] min-w-[300px] pt-0.5">
						<SegmentedControl
							titles={{
								Balance: TabType.Balance,
								Expenses: TabType.Expenses,
								History: TabType.History,
							}}
							selectedItem={selectedButton}
							setSelectedItem={setSelectedButton}
						/>
					</div>
				</div>
			</div>
			<div className="grow flex px-20 h-[90%] pb-10 pt-4">
				{renderContent()}
				<div
					className={`flex-column gap-5 py-10 rounded-3xl panel-shadow text-xl overflow-hidden
                    ${selectedEditor ? 'ml-5 px-10' : 'ml-0 px-0'}
                    transition-all duration-700 ease-in-out`}
					style={{ width: selectedEditor ? '50%' : '0px', opacity: selectedButton ? 1 : 0 }}
				>
					{renderEditor()}
				</div>
			</div>
		</div>
	);
}
