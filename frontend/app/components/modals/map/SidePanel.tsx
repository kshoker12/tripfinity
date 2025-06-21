import {useRef, useState} from 'react';
import OverviewView from '~/components/modals/map/overview/OverviewView';
import { RoutePlanner } from '~/components/modals/map/routePlanner/RoutePlanner';
import {type MapRoute, type MapPlace, TravelMode} from '~/types/mapTypes';
import { v4 as uuid } from 'uuid';
import PrimaryTextButton from "~/components/PrimaryTextButton";
import {useAppDispatch, useAppSelector} from "~/store/hooks";
import {saveRoute, updatePlace} from "~/store/slices/mapSlice";
import {AnimatePresence, LayoutGroup, motion} from "motion/react";
import {SearchPlacesCombobox} from "~/components/modals/map/utilities/SearchPlaces";
import {SearchPrompt} from "~/components/modals/map/search/SearchPrompt";
import {
    MapSidePanelContext, useMapAPIContext,
    useMapPlaceSelectionContext,
    useMapRouteSelectionContext
} from "~/components/modals/map/Contexts";
import PlaceDetails from "~/components/modals/map/details/PlaceDetails";
import {type Optional, sidePanelContentLayoutId} from "~/components/modals/map/shared";
import {createNewPlace, type MapGooglePlace} from "~/components/modals/map/utilities/Places";
import {selectedSavedPlaces} from "~/store/selectors/mapSelectors";
import {
    PlacesAutocompleteContext,
    usePlacesAutocompleteSuggestions
} from "~/components/modals/map/utilities/Autocomplete";

type Props = {};

export enum SidePanelMode {
    Overview = "Overview",
    RoutePlanner = "RoutePlanner",
    SearchPrompt = "SearchPrompt",
    SearchResults = "SearchResults",
    PlaceDetails = "PlaceDetails",
    RouteDetails = "RouteDetails",
}

export default function SidePanel(props: Props) {
    const dispatch = useAppDispatch();
    const savedPlaces = useAppSelector(selectedSavedPlaces);

    const { directionsRenderer } = useMapAPIContext();
    const { setSelectedPlace, setSelectedGooglePlace } = useMapPlaceSelectionContext();
    const { selectedRoute, setSelectedRoute } = useMapRouteSelectionContext();

    const [searchString, setSearchString] = useState("");
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
    const searchPlaceAutocompleteState = usePlacesAutocompleteSuggestions(
        suggestions, setSuggestions, selectPlace
    );

    const [mode, setMode] = useState(SidePanelMode.Overview);
    const [isSearching, setIsSearching] = useState(false);

    function renderPanelContent() {
        const key = mode.toString();
        if (isSearching) {
            // return <SearchPrompt key={SidePanelMode.SearchPrompt.toString()} />;
        }
        switch (mode) {
            case SidePanelMode.Overview:
                return (
                    <motion.div exit={{ opacity: 0 }} layoutId={sidePanelContentLayoutId}
                                onLayoutAnimationComplete={clearSelection}>
                        <OverviewView key={key} />
                    </motion.div>
                );
            case SidePanelMode.RoutePlanner:
                return <RoutePlanner key={key} />;
            case SidePanelMode.PlaceDetails:
                return <PlaceDetails key={key} />;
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
            dispatch(updatePlace(place));
        }
        setSelectedPlace(place);
        setSelectedGooglePlace(googlePlace);
        setMode(SidePanelMode.PlaceDetails);
    }

    function searchPlaces(keyword: string) {
        console.log(`User searched for ${keyword}`);
    }

    function clearSelection() {
        setSelectedPlace(null);
        setSelectedGooglePlace(null);
        setSelectedRoute(null);

        directionsRenderer?.set('directions', null);
    }

    function planARoute() {
        setSelectedRoute(templateRoute);
        setMode(SidePanelMode.RoutePlanner);
    }

    function saveRoutePlanning() {
        /* Validate and save draft route */
        // hard code images for route
        selectedRoute!.images = [
            "https://you.ubc.ca/wp-content/uploads/2025/05/ubc-vancouver-campus.jpg",
        ];

        dispatch(saveRoute(selectedRoute));
        setMode(SidePanelMode.Overview);
    }

	return (
		<motion.div
			className={`absolute inset-y-6 left-6 w-2/5 min-w-[450px] z-0
			    flex flex-col gap-6 justify-between`}
            layout
		>
            <LayoutGroup>
                {/* Top action bar */}
                <AnimatePresence mode="popLayout">
                    {(mode !== SidePanelMode.RoutePlanner) && (
                        <motion.div className="flex flex-row gap-5 justify-between z-20"
                                    initial={{ opacity: 0, y: -15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -15 }}
                        >
                            <PlacesAutocompleteContext.Provider value={{
                                searchString, setSearchString,
                                suggestions, setSuggestions,
                                ...searchPlaceAutocompleteState
                            }} >
                                <SearchPlacesCombobox inputRef={searchInputRef} inputFocused={isSearching} onInputFocusChange={setIsSearching}
                                                      confirmSearch={searchPlaces} selectPlace={selectPlace} />
                            </PlacesAutocompleteContext.Provider>
                            <AnimatePresence mode="popLayout">
                                {(!isSearching && mode !== SidePanelMode.SearchResults) && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                        <PrimaryTextButton text="Plan a Route" onClick={planARoute} />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Main content */}
                <motion.div className={'grow bg-white rounded-4xl control-shadow overflow-y-auto z-10'} layout>
                    <MapSidePanelContext.Provider value={{ mode, setMode }}>
                        <AnimatePresence mode="wait">
                            {renderPanelContent()}
                        </AnimatePresence>
                    </MapSidePanelContext.Provider>
                </motion.div>

                {/* Bottom action bar */}
                <AnimatePresence mode="popLayout">
                    {(mode === SidePanelMode.RoutePlanner) && (
                        <motion.div
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 15 }}>
                            <PlanRouteActionBar
                                onCancel={() => setMode(SidePanelMode.Overview)}
                                onSave={saveRoutePlanning}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </LayoutGroup>
		</motion.div>
	);
}

const PlanRouteActionBar = ({ onCancel, onSave }: { onCancel: () => void; onSave: () => void }) => (
	<div className="flex flex-row justify-between z-20">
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

const templateRoute: MapRoute = {
    id: uuid(),
    name: "",
    description: "",
    tagIds: [],
    images: [],
    from: {
        name: "",
        googlePlaceId: null,
        address: null,
        location: null,
        level: 0,
        iconId: null,
    },
    stops: [],
    to: {
        name: "",
        googlePlaceId: null,
        address: null,
        location: null,
        level: 0,
        iconId: null,
    },
    travelMode: TravelMode.Walking,
    itineraryItemId: null,
};