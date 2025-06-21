import type {Optional} from "~/components/modals/map/shared";

export interface MapState {
	plannedRoutes: MapRoute[];
	savedPlaces: MapPlace[];
	routeTags: MapRouteTag[];
}

export interface Taggable {
	tagIds: string[];
}

export enum TravelMode {
	Walking = 'WALKING',
	Cycling = 'BICYCLING',
	Driving = 'DRIVING',
	Transit = 'TRANSIT',
}

export interface MapRoute extends Taggable {
	readonly id: string;
	name: string;
	description: string;
	images: string[];
	from: MapRouteStop;
	stops: MapRouteStop[];
	to: MapRouteStop;
	travelMode: TravelMode;
	itineraryItemId: Optional<string>;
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
    id: string;
	googlePlaceId: string;
	name: string;
	address: string;
	description: Optional<string>;
    location: google.maps.LatLngLiteral;
    viewport: Optional<google.maps.LatLngBoundsLiteral>,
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
	readonly id: string;
	name: string;
	color: string;
	iconId: Optional<string>;
}
