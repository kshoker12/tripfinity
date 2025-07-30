import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from 'lucide-react';
import { useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectCurrentDay, selectDays, selectItineraryMode } from '~/store/selectors/itinerariesSelectors';
import { setCurrentDay, setItineraryMode } from '~/store/slices/itinerariesSlice';
import { ItineraryMode, type Activity } from '~/types/itinerariesTypes';
import { formatDate } from '~/utils/helpers';
import { DayCard } from './DayCard';

interface TripCalendarProps {
	onEditActivity?: (activity: Activity) => void;
}

export default function TripCalendar({ onEditActivity }: TripCalendarProps) {
	const dispatch = useAppDispatch();
	const trip = useAppSelector(selectTrip)!;
	const mode = useAppSelector(selectItineraryMode);
	const currentDay = useAppSelector(selectCurrentDay);
	const days = useAppSelector(selectDays);

	const goToNextDay = () => {
		if (currentDay < days.length - 1) {
			dispatch(setCurrentDay(currentDay + 1));
		}
	};
	const goToPrevDay = () => {
		if (currentDay > 0) {
			dispatch(setCurrentDay(currentDay - 1));
		}
	};

	const { startDate, endDate, overallDate } = useMemo(() => {
		if (trip === null || days.length === 0) {
			return { startDate: '', endDate: '', overallDate: '' };
		} else {
			// Parse dates as local dates to avoid timezone issues
			return { 
				startDate: formatDate(new Date(trip.startDate + 'T00:00:00')), 
				endDate: formatDate(new Date(trip.endDate + 'T00:00:00')), 
				overallDate: formatDate(new Date(days[currentDay].date + 'T00:00:00')) 
			};
		}
	}, [trip, currentDay, days]);

	return (
		<div className="flex-column size-full bg-white">
			<div className="bg-white border-b border-gray-100 p-3 sm:p-4 lg:p-6">
				<h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 break-words">{trip.name}</h2>
				<p className="text-xs sm:text-sm text-gray-500 mt-1">
					{startDate} - {endDate}
				</p>
			</div>
			<div className="bg-white px-3 sm:px-4 lg:px-6 py-3 sm:py-4 flex items-center justify-between border-b border-gray-100">
				<button 
					onClick={goToPrevDay} 
					disabled={currentDay === 0} 
					className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
				>
					<ChevronLeftIcon size={18} className="sm:w-5 sm:h-5 text-gray-600" />
				</button>
				<h3 className="text-base sm:text-lg text-gray-900 font-medium text-center flex-1 px-2">{overallDate}</h3>
				<button 
					onClick={goToNextDay} 
					disabled={currentDay === days.length - 1} 
					className="p-1.5 sm:p-2 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
				>
					<ChevronRightIcon size={18} className="sm:w-5 sm:h-5 text-gray-600" />
				</button>
			</div>
			<div className="flex-1 overflow-y-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-4">
				{days.length > 0 && <DayCard day={days[currentDay]} onEditActivity={onEditActivity}/>}
			</div>
			<div className="border-t border-gray-100 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 overflow-x-auto">
				<div className="flex gap-2 sm:gap-1 min-w-max">
					{days.map((day, index) => {
						const date = new Date(day.date + 'T00:00:00').getDate();
						return (
							<button
								key={index}
								onClick={() => dispatch(setCurrentDay(index))}
								className={`
                flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm
                transition-all duration-200 ease-in-out
                ${currentDay === index ? 'bg-sage text-white shadow-sm' : day.activities.length > 0 ? 'bg-light-sage/60 text-sage hover:bg-light-sage' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}
              `}
							>
								{date}
							</button>
						);
					})}
				</div>
			</div>
			<div className="border-t border-gray-100 p-3 sm:p-4 lg:p-6 space-y-2 sm:space-y-0">
				<button
					disabled = {mode === ItineraryMode.IDLE}
					onClick={() => {
						dispatch(setItineraryMode(ItineraryMode.IDLE));
					}}
					className="disabled:hidden rounded-full w-full bg-red-300 hover:bg-red-400 text-white py-2.5 sm:py-3 px-3 sm:px-4 flex items-center justify-center transition-colors duration-200 text-sm sm:text-base"
				>
					Cancel
				</button>
				<button
					disabled = {mode !== ItineraryMode.IDLE}
					onClick={() => {
						dispatch(setItineraryMode(ItineraryMode.ADD));
					}}
					className="disabled:hidden rounded-full w-full bg-sage hover:bg-[#4c7867] text-white py-2.5 sm:py-3 px-3 sm:px-4 flex items-center justify-center transition-colors duration-200 text-sm sm:text-base"
				>
					<PlusIcon size={18} className="sm:w-5 sm:h-5 mr-1.5 sm:mr-2" />
					Add Activity
				</button>
			</div>
		</div>
	);
}
