import React from 'react';
import { useAppSelector, useAppDispatch } from '~/store/hooks';
import { selectItineraryMode } from '~/store/selectors/itinerariesSelectors';
import { setItineraryMode, setEditingActivity, clearEditingActivity } from '~/store/slices/itinerariesSlice';
import { ItineraryMode, type Activity } from '~/types/itinerariesTypes';
import { selectTrip } from '~/store/selectors/appSelectors';
import { formatDate } from '~/utils/helpers';
import { CalendarIcon } from 'lucide-react';
import AddActivity from './AddActivity';
import TripCalendar from './TripCalendar';

export default function ItinerariesModal() {
	const mode = useAppSelector(selectItineraryMode);
	const trip = useAppSelector(selectTrip)!;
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

	const { startDate, endDate } = React.useMemo(() => {
		if (trip === null) {
			return { startDate: '', endDate: '' };
		} else {
			return { 
				startDate: formatDate(new Date(trip.startDate + 'T00:00:00')), 
				endDate: formatDate(new Date(trip.endDate + 'T00:00:00'))
			};
		}
	}, [trip]);

	return (
		<div className="flex flex-col h-full bg-gray-50">
			{/* Unified Banner */}
			<div className="bg-gradient-to-r from-sage to-emerald-700 text-white p-4 sm:p-6">
				<div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
					<CalendarIcon size={18} className="sm:w-6 sm:h-6 text-white/90" />
					<h2 className="text-lg sm:text-2xl font-bold">{trip.name}</h2>
				</div>
				<p className="text-white/80 text-xs sm:text-sm font-medium">
					{startDate} - {endDate}
				</p>
			</div>

			{/* Content Area */}
			<div className="flex flex-col lg:flex-row flex-1 overflow-y-auto lg:overflow-hidden">
				{/* Calendar Section */}
				<div className={`${mode !== ItineraryMode.IDLE ? 'lg:w-3/5 xl:w-2/3' : 'w-full'} transition-all duration-500 ease-in-out`}>
					<div className="h-full bg-white shadow-sm border border-gray-100 overflow-hidden">
						<TripCalendar onEditActivity={handleEditActivity} />
					</div>
				</div>
				
				{/* Add Activity Section */}
				<div
					className={`flex flex-col gap-0 h-fit lg:h-full lg:overflow-hidden 
						${mode !== ItineraryMode.IDLE ? 'lg:w-2/5 xl:w-1/3 opacity-100' : 'w-0 opacity-0'}
						transition-all duration-500 ease-in-out`}
				>
					<div className="h-full bg-white shadow-sm border border-gray-100 lg:overflow-hidden">
						<AddActivity onCancelEdit={handleCancelEdit} />
					</div>
				</div>
			</div>
		</div>
	);
}
