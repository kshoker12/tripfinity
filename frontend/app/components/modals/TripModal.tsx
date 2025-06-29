import React, { useState } from 'react';
import DashboardModal from '../DashboardModal';
import TripSetupModal from './itineraries/TripSetup';
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import PrimaryTextButton from '../shared/PrimaryTextButton';

export default function TripModal() {
	const [open, setOpen] = useState(false);
	const trip = useAppSelector(selectTrip);

	return (
		<div className="flex h-full">
			<PrimaryTextButton text={trip !== null ? "Edit Destination" : "Choose Destination"}
				onClick={() => setOpen(true)}  />
			<DashboardModal open={open} setOpen={setOpen}>
				<TripSetupModal setOpen={setOpen} />
			</DashboardModal>
		</div>
	);
}
