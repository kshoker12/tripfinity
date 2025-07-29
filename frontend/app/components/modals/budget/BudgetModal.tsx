import { useState } from 'react';
import Balance from './Balance';
import History from './History';
import Expenses from './Expenses';
import PaymentLogEditor from './PaymentLogEditor';
import ExpenseEditor from './ExpenseEditor';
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
			<div className="sticky z-500 top-0 flex-column px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 bg-white">
				<div className="flex flex-col sm:flex-row h-auto sm:h-[3em] sm:min-h-[3em] justify-between gap-4 sm:gap-0">
					<div className="flex items-center justify-center sm:justify-start">
						<h1 className="font-bold text-2xl sm:text-3xl md:text-4xl text-center sm:text-left">Smart Split</h1>
					</div>
					<div className="w-full sm:w-2/5 sm:max-w-[500px] sm:min-w-[300px] pt-0.5">
						<SegmentedControl
							titles={{
								"Balance": TabType.Balance,
								"Group Expenses": TabType.Expenses,
								"Payment History": TabType.History,
							}}
							selectedItem={selectedButton}
							setSelectedItem={setSelectedButton}
						/>
					</div>
				</div>
			</div>
			<div className="grow flex flex-col lg:flex-row px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 h-[90%] pb-10 pt-4">
				{renderContent()}
				<div
					className={`flex-column gap-5 py-10 rounded-3xl panel-shadow text-xl overflow-hidden
                    ${selectedEditor ? 'lg:ml-5 px-4 sm:px-6 lg:px-10' : 'lg:ml-0 px-0'}
                    transition-all duration-700 ease-in-out`}
					style={{ 
						width: selectedEditor ? '100%' : '0px', 
						opacity: selectedButton ? 1 : 0,
						maskImage: 'linear-gradient(to bottom, black 0%, black 85%, transparent 100%)',
						WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 85%, transparent 100%)'
					}}
				>
					{renderEditor()}
				</div>
			</div>
		</div>
	);
}