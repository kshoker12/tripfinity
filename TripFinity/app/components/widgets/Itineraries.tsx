import React, { useState } from 'react';
import { useAppDispatch } from '~/store/hooks';
import DashboardModal from '../DashboardModal';
import ItinerariesModal from '../modals/ItinerariesModal';

export default function Itineraries() {
	const [open, setOpen] = useState(false);

	return (
		<>
			<DashboardModal open={open} setOpen={setOpen}>
				<ItinerariesModal />
			</DashboardModal>
			<button
				onClick={() => {
					setOpen(true);
				}}
				className="ease-in-out duration-200 transform hover:scale-102
            transition-transform flex-row-center space-x-4 h-full w-full control-shadow p-2 rounded-xl bg-gradient-to-r from-yellow-400 to-lime-400"
			>
				<span className="text-3xl font-bold text-white">Itineraries</span>
				<i className="fas fa-calendar-days text-4xl text-white" />
			</button>
		</>
	);
}
