import {createContext, useContext} from "react";
import type {MapPlace, MapRoute} from "~/types/mapTypes";
import type {MapGooglePlace} from "~/components/modals/map/utilities/Places";
import type {SidePanelMode} from "~/components/modals/map/SidePanel";
import type {Optional} from "~/components/modals/map/shared";

export const MapAPIContext = createContext<Optional<{
    map: Optional<google.maps.Map>;
    placesLibrary: Optional<google.maps.PlacesLibrary>;
    routesLibrary: Optional<google.maps.RoutesLibrary>;
    directionsService: Optional<google.maps.DirectionsService>;
    setDirectionsService: (directionsService: Optional<google.maps.DirectionsService>) => void;
    directionsRenderer: Optional<google.maps.DirectionsRenderer>;
    setDirectionsRenderer: (directionsRenderer: Optional<google.maps.DirectionsRenderer>) => void;
}>>(null);

export function useMapAPIContext() {
    return useContext(MapAPIContext)!;
}

export const MapPlaceSelectionContext = createContext<Optional<{
    selectedPlace: Optional<MapPlace>;
    setSelectedPlace: (place: Optional<MapPlace>) => void;
    selectedGooglePlace: Optional<MapGooglePlace>;
    setSelectedGooglePlace: (place: Optional<MapGooglePlace>) => void;
}>>(null);

export function useMapPlaceSelectionContext() {
    return useContext(MapPlaceSelectionContext)!;
}

export const MapRouteSelectionContext = createContext<Optional<{
    selectedRoute: Optional<MapRoute>;
    setSelectedRoute: (route: Optional<MapRoute>) => void;
}>>(null);

export function useMapRouteSelectionContext() {
    return useContext(MapRouteSelectionContext)!;
}

export const MapSidePanelContext = createContext<Optional<{
    mode: SidePanelMode;
    setMode: (mode: SidePanelMode) => void;
}>>(null);

export function useMapSidePanelContext() {
    return useContext(MapSidePanelContext)!;
}
