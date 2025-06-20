import React, { useState } from 'react';
import DashboardModal from '../DashboardModal';
import TripSetupModal from './itineraries/TripSetup';
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';

export default function TripModal() {
	const [open, setOpen] = useState(false);
	const trip = useAppSelector(selectTrip);

	return (
		<>
			<DashboardModal open={open} setOpen={setOpen}>
				<TripSetupModal setOpen={setOpen} />
			</DashboardModal>
			<button onClick={() => setOpen(true)} className={`bg-[#0070bb] text-gray-100 flex-row-center border px-4 py-1  rounded-full text-center`}>
				<span>{trip !== null ? 'Edit Destination' : 'Choose Destination'}</span>
			</button>
		</>
	);
}
