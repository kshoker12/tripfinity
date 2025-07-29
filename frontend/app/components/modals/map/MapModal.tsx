import { memo, useEffect, useState } from 'react';
import { AdvancedMarker, Map as GoogleMap, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import SidePanel from '~/components/modals/map/SidePanel';
import { useAppSelector } from '~/store/hooks';
import { selectSavedPlaces, selectSelectedPlace, selectSelectedRoute } from '~/store/selectors/mapSelectors';
import type { Optional } from '~/utils/types';
import type { MapGooglePlace } from '~/components/modals/map/utilities/Places';
import { MapAPIContext } from './Contexts';
import { LayoutGroup, motion } from 'motion/react';

const defaultMapCenter: google.maps.LatLngLiteral = {
	lat: 49.26541558534649,
	lng: -123.26037529257341,
};

export default function MapModal() {
	const savedPlaces = useAppSelector(selectSavedPlaces);
	const selectedPlace = useAppSelector(selectSelectedPlace);
	const selectedRoute = useAppSelector(selectSelectedRoute);

	const map = useMap();
	const routesLibrary = useMapsLibrary('routes');
	const placesLibrary = useMapsLibrary('places');

	const [directionsService, setDirectionsService] = useState<Optional<google.maps.DirectionsService>>(null);
	const [directionsRenderer, setDirectionsRenderer] = useState<Optional<google.maps.DirectionsRenderer>>(null);

	const [selectedGooglePlace, setSelectedGooglePlace] = useState<Optional<MapGooglePlace>>(null);

	useEffect(() => {
		if (!map || !routesLibrary) return;
		setDirectionsService(new routesLibrary.DirectionsService());
		setDirectionsRenderer(new routesLibrary.DirectionsRenderer({ map }));
	}, [routesLibrary, map]);

	return (
		<motion.div className="relative size-full">
			<GoogleMap id="googleMapsComponent"
				mapId={import.meta.env.VITE_GOOGLE_MAPS_MAP_ID}
				className="absolute inset-0"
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
				{!selectedPlace &&
					!selectedRoute &&
					savedPlaces.map((place) => (
						<AdvancedMarker key={place._id} position={place.location}>
							<Pin />
						</AdvancedMarker>
					))}
				{selectedGooglePlace && (
					<AdvancedMarker key={selectedGooglePlace.id}
						position={selectedGooglePlace.location}>
						<Pin background="#a7dbba" borderColor="#7db592" glyphColor="#7db592" scale={1.4} />
					</AdvancedMarker>
				)}
			</GoogleMap>

			<MapAPIContext value={{
				map,
				routesLibrary, placesLibrary,
				directionsService, setDirectionsService,
				directionsRenderer, setDirectionsRenderer,
			}}>
				<SidePanel selectedGooglePlace={selectedGooglePlace}
					setSelectedGooglePlace={setSelectedGooglePlace} />
			</MapAPIContext>
		</motion.div>
	);
}

// const BaseGoogleMap = memo(function({ children }: {}) {

// });
