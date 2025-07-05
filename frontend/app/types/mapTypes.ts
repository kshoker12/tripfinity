import type { SidePanelMode } from '~/components/modals/map/SidePanel';
import type { Optional } from '~/utils/types';

export interface MapState {
	routes: MapRoute[];
	savedPlaces: MapPlace[];
	routeTags: MapRouteTag[];
	sidePanelMode: SidePanelMode;
	selectedRoute: Optional<MapRoute>;
	selectedPlace: Optional<MapPlace>;
	error: Optional<string>;
}

export interface Taggable {
	tags: MapRouteTag[];
}

export enum TravelMode {
	Walking = 'WALKING',
	Cycling = 'BICYCLING',
	Driving = 'DRIVING',
	Transit = 'TRANSIT',
}

export interface MapRoute extends Taggable {
	_id: Optional<string>;
	name: string;
	description: string;
	images: string[];
	from: MapRouteStop;
	stops: MapRouteStop[];
	to: MapRouteStop;
	travelMode: TravelMode;
	itineraryItem: Optional<any>;
}

export type TemplateMapRoute = Omit<MapRoute, 'tags'> & {
	tags: string[];
}

export interface MapRouteStop {
	name: string;
	googlePlaceId: Optional<string>;
	address: Optional<string>;
	location: Optional<google.maps.LatLngLiteral>;
	level: 0 | 1;
	iconId: Optional<string>;
}

export interface MapPlace extends Taggable {
	_id: Optional<string>;
	name: string;
	address: string;
	description: Optional<string>;
	googlePlaceId: string;
	location: google.maps.LatLngLiteral;
	viewport: Optional<google.maps.LatLngBoundsLiteral>;
	images: string[];
	customInfo: Record<
		string,
		{
			value: string;
			iconId: Optional<string>;
		}
	>;
}

export interface MapRouteTag {
	_id: string;
	name: string;
	color: string;
	iconId: Optional<string>;
}
