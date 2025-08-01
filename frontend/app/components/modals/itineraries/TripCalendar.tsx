import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, CalendarIcon } from 'lucide-react';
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
		<div className="flex flex-col h-full">
			{/* Day Navigation */}
			<div className="bg-white px-6 py-4 border-b border-gray-100">
				<div className="flex items-center justify-between">
					<button 
						onClick={goToPrevDay} 
						disabled={currentDay === 0} 
						className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent transition-all duration-200"
					>
						<ChevronLeftIcon size={20} className="text-gray-600" />
					</button>
					<div className="text-center">
						<h3 className="text-lg font-semibold text-gray-900">{overallDate}</h3>
						<p className="text-sm text-gray-500">Day {currentDay + 1} of {days.length}</p>
					</div>
					<button 
						onClick={goToNextDay} 
						disabled={currentDay === days.length - 1} 
						className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent transition-all duration-200"
					>
						<ChevronRightIcon size={20} className="text-gray-600" />
					</button>
				</div>
			</div>

			{/* Activities Content */}
			<div className="flex-1 overflow-y-auto p-6">
				{days.length > 0 && <DayCard day={days[currentDay]} onEditActivity={onEditActivity}/>}
			</div>

			{/* Day Picker */}
			<div className="bg-white px-6 py-4 border-t border-gray-100">
				<div className="flex gap-2 overflow-x-auto pb-2">
					{days.map((day, index) => {
						const date = new Date(day.date + 'T00:00:00').getDate();
						const isActive = currentDay === index;
						const hasActivities = day.activities.length > 0;
						
						return (
							<button
								key={index}
								onClick={() => dispatch(setCurrentDay(index))}
								className={`
									flex-shrink-0 w-12 h-12 rounded-xl flex flex-col items-center justify-center text-sm font-medium
									transition-all duration-200 ease-in-out relative
									${isActive 
										? 'bg-sage text-white shadow-md scale-105' 
										: hasActivities 
											? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200' 
											: 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
									}
								`}
							>
								<span className="text-lg font-bold">{date}</span>
								{hasActivities && !isActive && (
									<div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-0.5 absolute bottom-1"></div>
								)}
							</button>
						);
					})}
				</div>
			</div>

			{/* Action Buttons */}
			<div className="bg-white px-6 py-4 border-t border-gray-100 space-y-3">
				{mode === ItineraryMode.IDLE ? (
					<button
						onClick={() => dispatch(setItineraryMode(ItineraryMode.ADD))}
						className="w-full bg-sage hover:bg-emerald-600 text-white py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-medium transition-all duration-200 shadow-sm hover:shadow-md"
					>
						<PlusIcon size={20} />
						Add Activity
					</button>
				) : (
					<button
						onClick={() => dispatch(setItineraryMode(ItineraryMode.IDLE))}
						className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-xl font-medium transition-all duration-200"
					>
						Cancel
					</button>
				)}
			</div>
		</div>
	);
}
