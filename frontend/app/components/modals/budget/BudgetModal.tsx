import { useState } from 'react';
import Balance from './Balance';
import History from './History';
import Expenses from './Expenses';
import PaymentLogEditor from './PaymentLogEditor';
import ExpenseEditor from './ExpenseEditor';
import { DollarSignIcon } from 'lucide-react';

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
		<div className="flex flex-col h-full bg-gradient-to-br from-white via-sage/5 to-light-sage/10 rounded-xl border border-gray-100 overflow-hidden">
			{/* Modern Header with Document-Style Tabs */}
			<div className="flex items-center justify-start space-x-10 p-6 bg-gradient-to-r from-sage to-emerald-700 text-white shadow-sm">
				<div className="flex items-center space-x-4">
					<div>
						<h1 className="font-bold text-xl sm:text-2xl lg:text-3xl">Smart Split</h1>
						<p className="text-sm text-white/80 mt-1">Manage expenses and payments</p>
					</div>
				</div>

				{/* Custom Segmented Control - Document Style */}
				<div className="flex bg-white/10 rounded-lg p-1">
					<button
						onClick={() => setSelectedButton(TabType.Balance)}
						className={`px-6 py-2 rounded-md font-medium text-sm transition-all duration-200 ${
							selectedButton === TabType.Balance
								? 'bg-white text-sage shadow-sm'
								: 'text-white/80 hover:text-white hover:bg-white/5'
						}`}
					>
						Balance
					</button>
					<button
						onClick={() => setSelectedButton(TabType.Expenses)}
						className={`px-6 py-2 rounded-md font-medium text-sm transition-all duration-200 ${
							selectedButton === TabType.Expenses
								? 'bg-white text-sage shadow-sm'
								: 'text-white/80 hover:text-white hover:bg-white/5'
						}`}
					>
						Group Expenses
					</button>
					<button
						onClick={() => setSelectedButton(TabType.History)}
						className={`px-6 py-2 rounded-md font-medium text-sm transition-all duration-200 ${
							selectedButton === TabType.History
								? 'bg-white text-sage shadow-sm'
								: 'text-white/80 hover:text-white hover:bg-white/5'
						}`}
					>
						Payment History
					</button>
				</div>
			</div>

			{/* Content Area with Proper Scrolling */}
			<div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
				{/* Main Content */}
				<div className="flex-1 overflow-hidden">
					{renderContent()}
				</div>
				
				{/* Editor Panel */}
				<div
					className={`flex flex-col gap-5 py-6 rounded-2xl shadow-sm border border-gray-100 bg-white overflow-hidden
                    ${selectedEditor ? 'lg:ml-0 px-4 sm:px-6' : 'lg:ml-0 px-0'}
                    transition-all duration-500 ease-in-out`}
					style={{ 
						width: selectedEditor ? '100%' : '0px', 
						opacity: selectedEditor ? 1 : 0,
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