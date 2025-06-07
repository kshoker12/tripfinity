import React, { useState } from 'react';
import { useAppDispatch } from '~/store/hooks';
import DashboardModal from '../DashboardModal';
import BudgetModal from '~/components/modals/budget/BudgetModal';

export default function Budget() {
	const [open, setOpen] = useState(false);

	return (
		<>
			<DashboardModal open={open} setOpen={setOpen}>
				<BudgetModal />
			</DashboardModal>
			<button
				onClick={() => {
					setOpen(true);
				}}
				className="ease-in-out duration-200 transform hover:scale-102
            transition-transform flex-row-center space-x-4 h-full w-full control-shadow p-2 rounded-xl bg-gradient-to-r from-blue-500 via-teal-400 to-green-300 "
			>
				<i className="fas fa-coins text-4xl text-white" />
				<span className="text-3xl font-bold text-white">Budget</span>
			</button>
		</>
	);
}
