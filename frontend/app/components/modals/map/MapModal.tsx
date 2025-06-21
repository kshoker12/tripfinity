import '~/components/modals/map/map-modal.css';
import {useEffect, useState} from "react";
import {AdvancedMarker, Map as GoogleMap, Pin, useMap, useMapsLibrary} from '@vis.gl/react-google-maps';
import SidePanel from '~/components/modals/map/SidePanel';
import { useAppSelector } from '~/store/hooks';
import { selectedSavedPlaces } from '~/store/selectors/mapSelectors';
import {GOOGLE_MAPS_MAP_ID, type Optional} from "~/components/modals/map/shared";
import type {MapPlace, MapRoute} from '~/types/mapTypes';
import type {MapGooglePlace} from "~/components/modals/map/utilities/Places";
import {MapAPIContext, MapPlaceSelectionContext, MapRouteSelectionContext} from './Contexts';

const defaultMapCenter: google.maps.LatLngLiteral = {
	lat: 49.26541558534649,
	lng: -123.26037529257341,
};

export default function MapModal() {
	const savedPlaces = useAppSelector(selectedSavedPlaces);

    const map = useMap();
    const routesLibrary = useMapsLibrary("routes");
    const placesLibrary = useMapsLibrary("places");

    const [directionsService, setDirectionsService] = useState<Optional<google.maps.DirectionsService>>(null);
    const [directionsRenderer, setDirectionsRenderer] = useState<Optional<google.maps.DirectionsRenderer>>(null);

    const [selectedPlace, setSelectedPlace] = useState<Optional<MapPlace>>(null);
    const [selectedGooglePlace, setSelectedGooglePlace] = useState<Optional<MapGooglePlace>>(null);
    const [selectedRoute, setSelectedRoute] = useState<Optional<MapRoute>>(null);

    useEffect(() => {
        if (!map || !routesLibrary) return;
        setDirectionsService(new routesLibrary.DirectionsService());
        setDirectionsRenderer(new routesLibrary.DirectionsRenderer({ map }));
    }, [routesLibrary, map]);

	return (
		<div className="relative size-full">
			<GoogleMap
				mapId={GOOGLE_MAPS_MAP_ID}
				className="absolute inset-0 z-0"
				defaultZoom={14.5}
				defaultCenter={defaultMapCenter}
				isFractionalZoomEnabled
                disableDefaultUI={true}
				fullscreenControl={false}
				streetViewControl={false}
				mapTypeControl={false}
				cameraControl={false}
				gestureHandling="greedy"
                disableDoubleClickZoom={true}
			>
				{!selectedPlace && !selectedRoute && savedPlaces.map((place) => (
                    <AdvancedMarker key={place.id} position={place.location}>
                        <Pin />
                    </AdvancedMarker>
                ))}
                {selectedGooglePlace && (
                    <AdvancedMarker key={selectedGooglePlace.id} position={selectedGooglePlace.location}>
                        <Pin background="#a7dbba" borderColor="#7db592" glyphColor="#7db592" scale={1.4} />
                    </AdvancedMarker>
                )}
			</GoogleMap>

            <MapAPIContext.Provider value={{
                map, routesLibrary, placesLibrary,
                directionsService, setDirectionsService,
                directionsRenderer, setDirectionsRenderer,
            }}>
                <MapPlaceSelectionContext.Provider value={{ selectedPlace, setSelectedPlace, selectedGooglePlace, setSelectedGooglePlace }}>
    			    <MapRouteSelectionContext.Provider value={{ selectedRoute, setSelectedRoute }}>
                        <SidePanel />
                    </MapRouteSelectionContext.Provider>
                </MapPlaceSelectionContext.Provider>
            </MapAPIContext.Provider>
		</div>
	);
}
