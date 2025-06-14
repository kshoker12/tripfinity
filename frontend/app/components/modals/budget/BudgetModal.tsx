import React, { useState } from 'react';
import Balance from './Balance';
import History from './History';
import Expenses from './Expenses';
import PaymentLogEditor from './PaymentLogEditor';
import ExpenseEditor from './ExpenseEditor';
import PrimaryTextButton from '~/components/PrimaryTextButton';
import ButtonGroup from '~/components/ButtonGroup';
import SegmentedControl from '~/components/SegmentedControl';

enum TabType {
    Expenses = "expenses",
    Balance = "balance",
    History = "history",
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
				return <PaymentLogEditor />;
			case BudgetEditor.AddExpense:
				return <ExpenseEditor />;
		}
	};

	return (
        <div className="flex flex-col h-full overflow-y-auto">
            <div className="sticky z-500 top-0 flex flex-col px-20 bg-white">
                <div className="flex flex-row mt-10 mb-7 font-bold text-4xl">
                    <h1>Smart Split</h1>
                </div>
                <div className="flex flex-row h-[3em] min-h-[3em] justify-between">
                    <div className="w-1/4 max-w-[500px] min-w-[300px]">
                        <SegmentedControl titles={{
                            "Balance": TabType.Balance,
                            "Expenses": TabType.Expenses,
                        }} selectedItem={selectedButton} setSelectedItem={setSelectedButton} />
                    </div>
                    <ButtonGroup titles={{
                        "Log Payment": BudgetEditor.LogPayment,
                        "+ Add Group Expense": BudgetEditor.AddExpense,
                    }}
                                 selectedItems={selectedEditor}
                                 setSelectedItems={(items) => setSelectedEditor(items[0] ?? null)}
                                 allowEmptySelection
                    />
                </div>
            </div>
            <div className="grow flex flex-row px-20 pb-20 h-full mt-7">
                {renderContent()}
                <div className={`flex flex-col gap-5 py-10 rounded-3xl panel-shadow text-xl overflow-hidden
                    ${selectedEditor ? "ml-5 px-10" : "ml-0 px-0"}
                    transition-all duration-700 ease-in-out`}
                     style={{ width: selectedEditor ? "50%" : "0px", opacity: selectedButton ? 1 : 0 }}>
                    {renderEditor()}
                </div>
            </div>
        </div>
	);
}
