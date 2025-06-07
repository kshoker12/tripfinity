import React, { useState } from 'react';
import { useAppDispatch } from '~/store/hooks';
import DashboardModal from '../DashboardModal';
import DocumentModal from '../modals/DocumentModal/DocumentModal';


export default function Document() {
	const [open, setOpen] = useState(false);

	return (
		<>
			<DashboardModal open={open} setOpen={setOpen}>
				<DocumentModal />
			</DashboardModal>
			<button
				onClick={() => {
					setOpen(true);
				}}
				className="ease-in-out duration-200 transform hover:scale-102
            transition-transform flex-row-center space-x-4 h-full w-full control-shadow p-2 rounded-xl bg-gradient-to-r from-orange-600 via-amber-400 to-orange-200"
			>
				<i className="fas fa-file-invoice text-4xl text-white" />
				<span className="text-3xl font-bold text-white">Document</span>
			</button>
		</>
	);
}
