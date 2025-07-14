import { useEffect, useRef, useState } from 'react';
import OverviewView from '~/components/modals/map/overview/OverviewView';
import { RoutePlanner } from '~/components/modals/map/routePlanner/RoutePlanner';
import { type MapRoute, type MapPlace, TravelMode, type TemplateMapRoute } from '~/types/mapTypes';
import PrimaryTextButton from '~/components/shared/PrimaryTextButton';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { saveSelectedRoute, setSelectedPlace, setSelectedRoute, setSidePanelMode, syncPlaceDetails } from '~/store/slices/mapSlice';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { SearchPlacesCombobox } from '~/components/modals/map/utilities/SearchPlaces';
import { useMapAPIContext } from '~/components/modals/map/Contexts';
import PlaceDetails from '~/components/modals/map/details/PlaceDetails';
import { sidePanelContentLayoutId } from '~/components/modals/map/shared';
import { createNewPlace, type MapGooglePlace } from '~/components/modals/map/utilities/Places';
import { selectSavedPlaces, selectSelectedRoute, selectSidePanelMode } from '~/store/selectors/mapSelectors';
import { PlacesAutocompleteContext, usePlacesAutocompleteSuggestions } from '~/components/modals/map/utilities/Autocomplete';
import type { Optional } from '~/utils/types';
import { selectTrip } from '~/store/selectors/appSelectors';

export enum SidePanelMode {
	Overview = 'Overview',
	RoutePlanner = 'RoutePlanner',
	SearchPrompt = 'SearchPrompt',
	SearchResults = 'SearchResults',
	PlaceDetails = 'PlaceDetails',
	RouteDetails = 'RouteDetails',
}

export type SidePanelProps = {
	selectedGooglePlace: Optional<MapGooglePlace>;
	setSelectedGooglePlace: (selectedGooglePlace: Optional<MapGooglePlace>) => void;
};

export default function SidePanel(props: SidePanelProps) {
	const dispatch = useAppDispatch();
	const savedPlaces = useAppSelector(selectSavedPlaces);

	/* The current route selected for editing. */
	const [editorRoute, setEditorRoute] = useState<Optional<MapRoute>>(null);

	const { directionsRenderer } = useMapAPIContext();
	const { selectedGooglePlace, setSelectedGooglePlace } = props;

	const [searchString, setSearchString] = useState('');
	const searchInputRef = useRef<HTMLInputElement>(null);
	const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
	const searchPlaceAutocompleteState = usePlacesAutocompleteSuggestions(suggestions, setSuggestions, selectPlace);

	const mode = useAppSelector(selectSidePanelMode);

	const [isSearching, setIsSearching] = useState(false);

	function renderPanelContent() {
		const key = mode.toString();
		if (isSearching) {
			// TODO: finish implementation of text search
			// return <SearchPrompt key={SidePanelMode.SearchPrompt.toString()} />;
		}
		switch (mode) {
			case SidePanelMode.Overview:
				return (
					<motion.div className="flex size-full"
						exit={{ opacity: 0 }} layoutId={sidePanelContentLayoutId}>
						<OverviewView key={key} setEditorRoute={editRoute} />
					</motion.div>
				);
			case SidePanelMode.RoutePlanner:
				return <RoutePlanner key={key} selectedRoute={editorRoute!} setSelectedRoute={setEditorRoute} />;
			case SidePanelMode.PlaceDetails:
				return (
					<PlaceDetails key={key}
							selectedGooglePlace={selectedGooglePlace}
							setSelectedGooglePlace={setSelectedGooglePlace}
					/>
				);
			default:
				return <></>;
		}
	}

	function selectPlace(googlePlace: Optional<MapGooglePlace>, place: Optional<MapPlace> = null) {
		if (!place && !googlePlace) return;
		if (!place && googlePlace) {
			setSearchString(googlePlace.displayName);
			searchInputRef.current?.blur();
			// create new place with existing ID
			const savedPlace = savedPlaces.find((savedPlace) => savedPlace.googlePlaceId === googlePlace.id);
			place = createNewPlace(googlePlace, savedPlace);
			// update Redux store with the new MapPlace object
			dispatch(syncPlaceDetails(place));
		}
		dispatch(setSelectedPlace(place));
		setSelectedGooglePlace(googlePlace);
		dispatch(setSidePanelMode(SidePanelMode.PlaceDetails));
	}

	function searchPlaces(keyword: string) {
		// TODO: implement text search
		console.log(`User searched for ${keyword}`);
	}

	function editRoute(route: MapRoute) {
		dispatch(setSelectedRoute(route));
		setEditorRoute(route);
		dispatch(setSidePanelMode(SidePanelMode.RoutePlanner));
	}

	function cancelEditRoute() {
		dispatch(setSidePanelMode(SidePanelMode.Overview));
		setEditorRoute(null);
		dispatch(setSelectedRoute(null));
	}

	function saveRoutePlanning() {
		/* Validate and save draft route */
		// TODO: implement image upload instead of hard code images for route
		dispatch(setSelectedRoute({
			...editorRoute!,
			images: ['https://you.ubc.ca/wp-content/uploads/2025/05/ubc-vancouver-campus.jpg']
		}));
		dispatch(saveSelectedRoute());
	}
	
	useEffect(() => {
		if (mode === SidePanelMode.Overview) {
			directionsRenderer?.set('directions', null);
		}
	}, [mode]);

	return (
		<motion.div
			className={`absolute inset-y-6 left-6 w-2/5 min-w-[450px] z-0
			    flex-column gap-6 justify-between`}
			layout
		>
			<LayoutGroup>
				{/* Top action bar */}
				<AnimatePresence mode="popLayout">
					{mode !== SidePanelMode.RoutePlanner && (
						<motion.div className="flex gap-5 justify-between z-20"
							initial={{ opacity: 0, y: -15 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -15 }}
						>
							<PlacesAutocompleteContext.Provider
								value={{
									searchString,
									setSearchString,
									suggestions,
									setSuggestions,
									...searchPlaceAutocompleteState,
								}}
							>
								<SearchPlacesCombobox inputRef={searchInputRef} inputFocused={isSearching} onInputFocusChange={setIsSearching} confirmSearch={searchPlaces} selectPlace={selectPlace} />
							</PlacesAutocompleteContext.Provider>
							<AnimatePresence mode="popLayout">
								{!isSearching && mode !== SidePanelMode.SearchResults && (
									<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
										<PrimaryTextButton text="Plan a Route" fullSize
											onClick={() => editRoute(getTemplateRoute())} />
									</motion.div>
								)}
							</AnimatePresence>
						</motion.div>
					)}
				</AnimatePresence>

				{/* Main content */}
				<motion.div className={'grow bg-white rounded-4xl control-shadow overflow-y-auto z-10'} layout>
					<AnimatePresence mode="wait">{renderPanelContent()}</AnimatePresence>
				</motion.div>

				{/* Bottom action bar */}
				<AnimatePresence mode="popLayout">
					{mode === SidePanelMode.RoutePlanner && (
						<motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 15 }}>
							<PlanRouteActionBar onCancel={cancelEditRoute} onSave={saveRoutePlanning} />
						</motion.div>
					)}
				</AnimatePresence>
			</LayoutGroup>
		</motion.div>
	);
}

const PlanRouteActionBar = ({ onCancel, onSave }: { onCancel: () => void; onSave: () => void }) => (
	<div className="flex justify-between z-20">
		<div className="w-fit min-w-fit bg-white hover:bg-gray-200 rounded-full control-shadow transition-all">
			<button onClick={onCancel} className="size-full">
				<p className="mx-5 my-3 font-medium text-[1.1rem] text-gray-500">Cancel</p>
			</button>
		</div>
		<div className="w-fit min-w-fit button-primary rounded-full control-shadow">
			<button onClick={onSave} className="size-full">
				<p className="mx-5 my-3 font-medium text-[1.1rem] text-white">Save Route</p>
			</button>
		</div>
	</div>
);

function getTemplateRoute(): MapRoute {
	return {
		_id: null,
		name: '',
		description: '',
		tags: [],
		images: [],
		from: {
			name: '',
			googlePlaceId: null,
			address: null,
			location: null,
			level: 0,
			iconId: null,
		},
		stops: [],
		to: {
			name: '',
			googlePlaceId: null,
			address: null,
			location: null,
			level: 0,
			iconId: null,
		},
		travelMode: TravelMode.Walking,
		itineraryItem: null,
	};
}