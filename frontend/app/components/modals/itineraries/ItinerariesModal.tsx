import React from 'react';
import { useAppSelector, useAppDispatch } from '~/store/hooks';
import { selectItineraryMode } from '~/store/selectors/itinerariesSelectors';
import { setItineraryMode, setEditingActivity, clearEditingActivity } from '~/store/slices/itinerariesSlice';
import { ItineraryMode, type Activity } from '~/types/itinerariesTypes';
import AddActivity from './AddActivity';
import TripCalendar from './TripCalendar';

export default function ItinerariesModal() {
	const mode = useAppSelector(selectItineraryMode);
	const dispatch = useAppDispatch();

	const handleEditActivity = (activity: Activity) => {
		// Set the mode to EDIT and store the activity in Redux state
		dispatch(setEditingActivity(activity));
		dispatch(setItineraryMode(ItineraryMode.EDIT));
	};

	const handleCancelEdit = () => {
		dispatch(clearEditingActivity());
		dispatch(setItineraryMode(ItineraryMode.ADD));
	};

	return (
		<div className="flex flex-col md:flex-row h-full w-full">
			<div className={`${mode !== ItineraryMode.IDLE ? 'md:w-1/2 lg:w-3/5 xl:w-2/3' : 'w-full'} transition-all duration-700 ease-in-out`}>
				<TripCalendar onEditActivity={handleEditActivity} />
			</div>
			<div
				className={`flex-column gap-3 sm:gap-4 lg:gap-5 py-4 sm:py-6 lg:py-10 text-lg sm:text-xl overflow-hidden 
                    ${mode !== ItineraryMode.IDLE ? 'ml-0 sm:ml-2 px-2 sm:px-4 opacity-100 md:w-1/2 lg:w-2/5 xl:w-1/3' : 'ml-0 px-0 w-0 opacity-0'}
                    transition-all duration-700 ease-in-out`}
			>
				<AddActivity onCancelEdit={handleCancelEdit} />
			</div>
		</div>
	);
}
