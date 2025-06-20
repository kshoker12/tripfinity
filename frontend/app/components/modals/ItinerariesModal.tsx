import React, { useState } from 'react';
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import TripCalendar from './itineraries/TripCalendar';
import TripSetup from './itineraries/TripSetup';
import { selectItineraryMode } from '~/store/selectors/itinerariesSelectors';
import { ItineraryMode } from '~/types/itinerariesTypes';
import AddActivity from './itineraries/AddActivity';

export default function ItinerariesModal() {
	const trip = useAppSelector(selectTrip);
	const mode = useAppSelector(selectItineraryMode);
	console.log(trip);

	return trip !== null ? (
		<>
			<div className="grow flex flex-row h-full w-full">
				<TripCalendar />
				<div
					className={`flex flex-col gap-5 py-10  text-xl overflow-hidden
                    ${mode === ItineraryMode.ADD ? 'ml-5 px-10' : 'ml-0 px-0'}
                    transition-all duration-700 ease-in-out`}
					style={{ width: mode === ItineraryMode.ADD ? '50%' : '0px', opacity: mode === ItineraryMode.ADD ? 1 : 0 }}
				>
					<AddActivity />
				</div>
			</div>
		</>
	) : (
		<div className="text-gray-600 flex-col-center size-full">Please choose Trip</div>
	);
}
