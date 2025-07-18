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
			<div className="flex flex-col md:flex-row  h-full w-full">
				<TripCalendar />
				<div
					className={`flex-column gap-5 md:gap-2 lg:gap-5 py-10 text-xl overflow-hidden 
                    ${mode === ItineraryMode.ADD ? 'ml-2 px-4  opacity-100 flex-1' : 'ml-0 px-0 w-0 opacity-0'}
                    transition-all duration-700 ease-in-out`}
				>
					<AddActivity />
				</div>
			</div>
		</>
	) : (
		<div className="text-gray-600 flex-col-center size-full">Please choose Trip</div>
	);
}
