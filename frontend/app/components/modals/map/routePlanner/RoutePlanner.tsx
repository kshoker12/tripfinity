import { useEffect, useRef, useState } from 'react';
import { Checkbox, IconButton, InputBase, inputBaseClasses } from '@mui/material';
import { type MapRoute, type MapRouteStop, TravelMode } from '~/types/mapTypes';
import { sidePanelContentLayoutId } from '~/components/modals/map/shared';
import { AnimatePresence, LayoutGroup, motion, MotionConfig } from 'motion/react';
import { useMapAPIContext } from '~/components/modals/map/Contexts';
import { Accordion } from '~/components/shared/Accordion';
import { SearchPlacesCombobox } from '~/components/modals/map/utilities/SearchPlaces';
import type { MapGooglePlace } from '~/components/modals/map/utilities/Places';
import { PlacesAutocompleteContext, PlacesAutocompleteSuggestionList, usePlacesAutocompleteSuggestions } from '~/components/modals/map/utilities/Autocomplete';
import type { Optional } from '~/utils/types';
import { deepCopyPlainObject } from '~/utils/helpers';

import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import DirectionsWalkIcon from '@mui/icons-material/DirectionsWalk';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import DirectionsBikeIcon from '@mui/icons-material/DirectionsBike';
import DirectionsTransitIcon from '@mui/icons-material/DirectionsTransit';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';
import AddLocationAltIcon from '@mui/icons-material/AddLocationAlt';
import AddIcon from '@mui/icons-material/Add';
import ClearIcon from '@mui/icons-material/Clear';
import SignpostIcon from '@mui/icons-material/Signpost';
import PlaceIcon from '@mui/icons-material/Place';

export type RoutePlannerProps = {
	selectedRoute: MapRoute;
	setSelectedRoute: (route: MapRoute) => void;
};

export function RoutePlanner({ selectedRoute, setSelectedRoute }: RoutePlannerProps) {
	const { directionsService, directionsRenderer } = useMapAPIContext();
	const [currentRoute, setCurrentRoute] = useState<Record<string, google.maps.DirectionsResult>>({});
	const [cachedRoutes, setCachedRoutes] = useState<Record<string, google.maps.DirectionsResult>>({});

	useEffect(() => {
		showRoute(selectedRoute!);
	}, []);

	/* Start place input states and hooks */
	const [startPlaceName, setStartPlaceName] = useState(selectedRoute!.from.name);
	const [isEditingStartPlace, setIsEditingStartPlace] = useState(false);
	const startPlaceInputRef = useRef<HTMLInputElement>(null);
	const [startPlaceSuggestions, setStartPlaceSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
	const startPlaceAutocompleteState = usePlacesAutocompleteSuggestions(startPlaceSuggestions, setStartPlaceSuggestions, selectStartPlace, {
		fetchEssentialsOnly: true,
	});

	/* Destination place input states and hooks */
	const [destinationPlaceName, setDestinationPlaceName] = useState(selectedRoute!.to.name);
	const [isEditingDestinationPlace, setIsEditingDestinationPlace] = useState(false);
	const destinationPlaceInputRef = useRef<HTMLInputElement>(null);
	const [destinationPlaceSuggestions, setDestinationPlaceSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
	const destinationPlaceAutocompleteState = usePlacesAutocompleteSuggestions(destinationPlaceSuggestions, setDestinationPlaceSuggestions, selectDestinationPlace, {
		fetchEssentialsOnly: true,
	});

	function updateSelectedRoute(newSelectedRoute: MapRoute) {
		setSelectedRoute(newSelectedRoute);
		showRoute(newSelectedRoute);
	}

	function selectStartPlace(googlePlace: Optional<MapGooglePlace>) {
		if (!googlePlace) return;
		setStartPlaceName(googlePlace.displayName);
		startPlaceInputRef.current?.blur();

		const newSelectedRoute = deepCopyPlainObject(selectedRoute)!;
		newSelectedRoute.from.name = googlePlace.displayName;
		newSelectedRoute.from.googlePlaceId = googlePlace.id;
		newSelectedRoute.from.address = googlePlace.formattedAddress;
		newSelectedRoute.from.location = googlePlace.location;

		updateSelectedRoute(newSelectedRoute);
	}

	function selectDestinationPlace(googlePlace: Optional<MapGooglePlace>) {
		if (!googlePlace) return;
		setDestinationPlaceName(googlePlace.displayName);
		destinationPlaceInputRef.current?.blur();

		const newSelectedRoute = deepCopyPlainObject(selectedRoute)!;
		newSelectedRoute.to.name = googlePlace.displayName;
		newSelectedRoute.to.googlePlaceId = googlePlace.id;
		newSelectedRoute.to.address = googlePlace.formattedAddress;
		newSelectedRoute.to.location = googlePlace.location;

		updateSelectedRoute(newSelectedRoute);
	}

	function showRoute(route: MapRoute) {
		if (!directionsService) {
			return alert('Directions service is not available at the moment, please try again later!');
		}

		if (!route.from.location || !route.to.location) return;

		const waypointsCacheComponent = route.stops.map((stop) => stop.googlePlaceId).join('~~');
		const cacheKey = `${route.travelMode}|${route.from.googlePlaceId}~~${waypointsCacheComponent}~~${route.to.googlePlaceId}`;
		const cachedRoute = cachedRoutes[cacheKey];
		if (cachedRoute) {
			setCurrentRoute({ [cacheKey]: cachedRoute });
			return renderRoute(cachedRoute);
		}
		// convert waypoints
		const waypoints = route.stops.flatMap((stop) => {
			return stop.location ? { location: stop.location } : [];
		});

		directionsService
			.route({
				origin: route.from.location,
				destination: route.to.location,
				waypoints: route.travelMode !== TravelMode.Transit ? waypoints : [],
				travelMode: google.maps.TravelMode[route.travelMode],
			})
			.then((result) => {
				setCurrentRoute({ [cacheKey]: result });
				setCachedRoutes({ ...cachedRoutes, [cacheKey]: result });
				renderRoute(result);
			})
			.catch((error) => alert(`Unable to get routes from ${route.from.name} to ${route.to.name} due to: ${error}`));
	}

	function renderRoute(route: google.maps.DirectionsResult) {
		if (directionsRenderer) {
			directionsRenderer.setDirections(route);
		} else {
			alert('Directions renderer is not available at the moment, please try again later!');
		}
	}

	function clearRoutes() {
		setCurrentRoute({});
		directionsRenderer?.set('directions', null);
	}

	return (
		<MotionConfig transition={{ layout: { type: 'spring', duration: 0.7 } }}>
			<motion.div className="flex flex-col" exit={{ opacity: 0 }} layoutId={sidePanelContentLayoutId}>
				<motion.span className="pt-15 px-10 pb-6" layout>
					<p className="font-bold text-3xl">Plan a Route</p>
				</motion.span>
				<div className="flex-column px-10">
					<NameInput selectedRoute={selectedRoute} setSelectedRoute={setSelectedRoute} />
					<div className="relative flex-column my-6 w-full">
						<PlacesAutocompleteContext.Provider
							value={{
								searchString: startPlaceName,
								setSearchString: setStartPlaceName,
								suggestions: startPlaceSuggestions,
								setSuggestions: setStartPlaceSuggestions,
								...startPlaceAutocompleteState,
							}}
						>
							<motion.div className="flex gap-4 h-[3em] text-sm" layout>
								<LayoutGroup>
									<AnimatePresence mode="popLayout">
										{!isEditingStartPlace && (
											<motion.div initial={{ opacity: 0 }}
												animate={{ opacity: 1 }}
												exit={{ opacity: 0 }}>
												<TravelModeMenu selectedRoute={selectedRoute}
													updateSelectedRoute={updateSelectedRoute}
												/>
											</motion.div>
										)}
									</AnimatePresence>
									<SearchPlacesCombobox
										placeholder="Choose a starting point"
										inputRef={startPlaceInputRef}
										inputFocused={isEditingStartPlace}
										onInputFocusChange={setIsEditingStartPlace}
										selectPlace={selectStartPlace}
										hideSearchAction
										disableSearchText
										hideDefaultSuggestionList
									/>
									{/*<DropPinButton />*/}
								</LayoutGroup>
							</motion.div>
							{isEditingStartPlace && <PlacesAutocompleteSuggestionList focused={isEditingStartPlace} />}
						</PlacesAutocompleteContext.Provider>
					</div>
					<LayoutGroup>
						<AnimatePresence mode="popLayout" initial={false}>
							{selectedRoute.travelMode !== TravelMode.Transit && (
								<motion.div className='flex-column mb-6 w-full'
									initial={{ opacity: 0, scale: 0 }}
									animate={{ opacity: 1, scale: 1 }}
									exit={{ opacity: 0, scale: 0 }}
									transition={{ type: 'spring', duration: 0.7 }}
								>
									<WaypointsAccordion selectedRoute={selectedRoute} setSelectedRoute={updateSelectedRoute} />
								</motion.div>
							)}
						</AnimatePresence>
						<div className="flex-column mb-6 w-full">
							<PlacesAutocompleteContext.Provider
								value={{
									searchString: destinationPlaceName,
									setSearchString: setDestinationPlaceName,
									suggestions: destinationPlaceSuggestions,
									setSuggestions: setDestinationPlaceSuggestions,
									...destinationPlaceAutocompleteState,
								}}
							>
								<motion.div className="flex gap-4 h-[3em] text-sm" layout>
									<SearchPlacesCombobox
										placeholder="Choose a destination"
										inputRef={destinationPlaceInputRef}
										inputFocused={isEditingDestinationPlace}
										onInputFocusChange={setIsEditingDestinationPlace}
										selectPlace={selectDestinationPlace}
										hideSearchAction
										disableSearchText
										hideDefaultSuggestionList
									/>
									{/*<DropPinButton />*/}
								</motion.div>
								{isEditingDestinationPlace && <PlacesAutocompleteSuggestionList focused={isEditingDestinationPlace} />}
							</PlacesAutocompleteContext.Provider>
						</div>
						<DescriptionTextarea selectedRoute={selectedRoute} setSelectedRoute={setSelectedRoute} />
					</LayoutGroup>
				</div>
			</motion.div>
		</MotionConfig>
	);
}

const NameInput = ({ selectedRoute, setSelectedRoute }: RoutePlannerProps) => {
	return (
		<motion.div
			className={`flex gap-2.5 items-center
            size-full px-4 py-1.5
            bg-white rounded-4xl control-shadow`}
			layout="position"
		>
			<TextFieldsIcon sx={{ color: 'gray' }} />
			<InputBase
				placeholder="Enter a Name"
				value={selectedRoute!.name}
				onChange={(event) => {
					setSelectedRoute({
						...selectedRoute!,
						name: event.target.value,
					});
				}}
				sx={{
					width: '100%',
					fontSize: '1rem',
					[`& .${inputBaseClasses.input}`]: {
						paddingBottom: 0.4,
					},
				}}
			/>
		</motion.div>
	);
};

const TravelModeMenu = (props: {
	selectedRoute: Optional<MapRoute>;
	updateSelectedRoute: (selectedRoute: MapRoute) => void;
}) => {
	const { selectedRoute, updateSelectedRoute } = props;
	const [expanded, setExpanded] = useState(false);

	const travelMode = selectedRoute!.travelMode;

	function getIcon(travelMode: TravelMode, onClick: () => void) {
		switch (travelMode) {
			case TravelMode.Walking:
				return <DirectionsWalkIcon fontSize="inherit" onClick={onClick} />;
			case TravelMode.Driving:
				return <DirectionsCarIcon fontSize="inherit" onClick={onClick} />;
			case TravelMode.Cycling:
				return <DirectionsBikeIcon fontSize="inherit" onClick={onClick} />;
			case TravelMode.Transit:
				return <DirectionsTransitIcon fontSize="inherit" onClick={onClick} />;
		}
	}

	return (
		<motion.div
			className={`flex items-center w-fit h-full pl-3.5 pr-2
            text-gray-500 text-3xl control-shadow cursor-pointer`}
			style={{ borderRadius: '20px' }}
			onClick={!expanded ? () => setExpanded(true) : undefined}
			layout
		>
			<motion.div className="relative flex gap-2 mr-1 text-2xl" layout>
				<motion.span className="flex items-center" layout>
					{getIcon(travelMode, () => setExpanded(!expanded))}
				</motion.span>
				<AnimatePresence mode="popLayout">
					{expanded &&
						Object.values(TravelMode).flatMap((travelModeValue) => {
							if (travelModeValue !== travelMode) {
								return (
									<motion.span key={travelModeValue} className="flex items-center" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} layout="position">
										{getIcon(travelModeValue, () => {
											updateSelectedRoute({ ...selectedRoute!, travelMode: travelModeValue });
											setExpanded(false);
										})}
									</motion.span>
								);
							}
							return [];
						})}
				</AnimatePresence>
			</motion.div>
			<motion.div layout="position">
				<span className={`flex items-center ${expanded ? 'rotate-180' : 'rotate-0'} transition-all`}>
					<ChevronRightIcon fontSize="inherit" onClick={() => setExpanded(!expanded)} />
				</span>
			</motion.div>
		</motion.div>
	);
};

const DropPinButton = () => (
	<button className="px-2.5 text-gray-500 rounded-4xl control-shadow">
		<GpsFixedIcon color="inherit" />
	</button>
);

const GOOGLE_MAPS_API_WAYPOINTS_LIMIT = 25;

const WaypointsAccordion = ({ selectedRoute, setSelectedRoute }: RoutePlannerProps) => {
	const [templateStop, setTemplateStop] = useState<Optional<MapRouteStop>>(null);

	const [stopName, setStopName] = useState('');
	const [isEditingStopPlaceName, setIsEditingStopPlaceName] = useState(false);
	const stopPlaceInputRef = useRef<HTMLInputElement>(null);
	const [stopPlaceSuggestions, setStopPlaceSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
	const stopPlaceAutocompleteState = usePlacesAutocompleteSuggestions(stopPlaceSuggestions, setStopPlaceSuggestions, selectStopPlace, {
		fetchEssentialsOnly: true,
	});

	const [isSecondary, setIsSecondary] = useState(false);

	function selectStopPlace(googlePlace: Optional<MapGooglePlace>) {
		if (!googlePlace) return;
		setStopName(googlePlace.displayName);
		stopPlaceInputRef.current?.blur();

		setTemplateStop({
			name: googlePlace.displayName,
			googlePlaceId: googlePlace.id,
			address: googlePlace.formattedAddress,
			location: googlePlace.location,
			level: isSecondary ? 1 : 0,
			iconId: null,
		});
	}

	function addStop() {
		if (!templateStop || !templateStop.googlePlaceId) return;

		setSelectedRoute({
			...selectedRoute!,
			stops: [...selectedRoute!.stops, templateStop],
		});
		setTemplateStop(null);
		setStopName('');
	}

	function removeStop(stop: MapRouteStop) {
		setSelectedRoute({
			...selectedRoute!,
			stops: selectedRoute!.stops.filter((routeStop) => routeStop.googlePlaceId !== stop.googlePlaceId),
		});
	}

	return (
		<Accordion
			summary={
				<div className="flex gap-2 text-gray-500">
					<AddLocationAltIcon />
					<p className="font-medium">Waypoints</p>
				</div>
			}
			isInitiallyExpanded={true}
		>
			<div className="flex-column text-gray-500">
				<motion.div className="relative flex-column gap-2" layout>
					<AnimatePresence>
						{selectedRoute!.stops.map((stop, index) => (
							<motion.div key={index} className="flex gap-2 items-center px-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} layout="position">
								{stop.level ? <div className="w-1.5"></div> : <></>}
								<PlaceIcon />
								<p className="w-full">{stop.name}</p>
								<button onClick={() => removeStop(stop)}>
									<ClearIcon />
								</button>
							</motion.div>
						))}
					</AnimatePresence>
				</motion.div>
				{selectedRoute!.stops.length > 0 && (
					<motion.hr className="relative mt-4 mb-2" layout />
				)}
				<PlacesAutocompleteContext.Provider
					value={{
						searchString: stopName,
						setSearchString: setStopName,
						suggestions: stopPlaceSuggestions,
						setSuggestions: setStopPlaceSuggestions,
						...stopPlaceAutocompleteState,
					}}
				>
					<motion.div className="flex gap-2 pl-2 pr-2" layout="position">
						<IconButton color="inherit" disableRipple>
							<SignpostIcon />
						</IconButton>
						<SearchPlacesCombobox
							placeholder="Enter a waypoint"
							inputRef={stopPlaceInputRef}
							inputFocused={isEditingStopPlaceName}
							onInputFocusChange={setIsEditingStopPlaceName}
							selectPlace={selectStopPlace}
							hideSearchAction
							disableSearchText
							hideDefaultSuggestionList
							noContentShadow
							fullSizeInput
						/>
						<IconButton color="inherit" onClick={addStop}
							disabled={selectedRoute.stops.length >= GOOGLE_MAPS_API_WAYPOINTS_LIMIT || !templateStop}
							disableRipple
						>
							<AddIcon />
						</IconButton>
					</motion.div>
					{isEditingStopPlaceName && <PlacesAutocompleteSuggestionList focused={isEditingStopPlaceName} />}
				</PlacesAutocompleteContext.Provider>
				<motion.div className="flex px-3 h-fit" layout="position">
					<label className="flex items-center">
						<Checkbox checked={isSecondary} onChange={() => setIsSecondary(!isSecondary)} disableRipple />
						<span>Secondary</span>
					</label>
				</motion.div>
			</div>
		</Accordion>
	);
};

const DescriptionTextarea = ({ selectedRoute, setSelectedRoute }: RoutePlannerProps) => {
	return (
		<motion.textarea
			cols={40}
			rows={5}
			placeholder="Enter a description"
			value={selectedRoute!.description}
			onChange={(event) => {
				setSelectedRoute({
					...selectedRoute!,
					description: event.target.value
				});
			}}
			className="h-fit min-h-[60px] p-3 mb-10 placeholder:text-gray-400 rounded-3xl control-shadow"
			layout
		>
			<span className="py-3">
				{selectedRoute!.description}
			</span>
		</motion.textarea>
	);
};
