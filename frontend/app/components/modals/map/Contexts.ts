import { createContext, useContext } from 'react';
import type { Optional } from '~/utils/types';

export const MapAPIContext = createContext<
	Optional<{
		map: Optional<google.maps.Map>;
		placesLibrary: Optional<google.maps.PlacesLibrary>;
		routesLibrary: Optional<google.maps.RoutesLibrary>;
		directionsService: Optional<google.maps.DirectionsService>;
		setDirectionsService: (directionsService: Optional<google.maps.DirectionsService>) => void;
		directionsRenderer: Optional<google.maps.DirectionsRenderer>;
		setDirectionsRenderer: (directionsRenderer: Optional<google.maps.DirectionsRenderer>) => void;
	}>
>(null);

export function useMapAPIContext() {
	return useContext(MapAPIContext)!;
}
