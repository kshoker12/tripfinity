import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import TripCalendar from './TripCalendar';
import TripSetup from './TripSetup';
import { selectItineraryMode } from '~/store/selectors/itinerariesSelectors';
import { ItineraryMode } from '~/types/itinerariesTypes';
import AddActivity from './AddActivity';

export default function ItinerariesModal() {
	const trip = useAppSelector(selectTrip);
	const mode = useAppSelector(selectItineraryMode);

	return trip !== null ? (
		<>
			<div className="flex flex-col md:flex-row h-full w-full">
				<div className={`${mode === ItineraryMode.ADD ? 'md:w-1/2 lg:w-3/5 xl:w-2/3' : 'w-full'} transition-all duration-700 ease-in-out`}>
					<TripCalendar />
				</div>
				<div
					className={`flex-column gap-3 sm:gap-4 lg:gap-5 py-4 sm:py-6 lg:py-10 text-lg sm:text-xl overflow-hidden 
                    ${mode === ItineraryMode.ADD ? 'ml-0 sm:ml-2 px-2 sm:px-4 opacity-100 md:w-1/2 lg:w-2/5 xl:w-1/3' : 'ml-0 px-0 w-0 opacity-0'}
                    transition-all duration-700 ease-in-out`}
				>
					<AddActivity />
				</div>
			</div>
		</>
	) : (
		<div className="text-gray-600 flex-col-center size-full text-sm sm:text-base">Please choose Trip</div>
	);
}
