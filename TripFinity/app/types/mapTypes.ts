export interface MapState {
	plannedRoutes: MapRoute[];
	pinnedLocations: PinnedLocation[];
	routeTags: MapRouteTag[];
}

export interface Taggable {
	tagIds: string[];
}

export enum TravelMode {
	walking = 'WALKING',
	cycling = 'BICYCLING',
	driving = 'DRIVING',
	transit = 'TRANSIT',
}

export interface MapRoute extends Taggable {
	readonly id: string;
	name: string;
	description: string;
	imageUrls: string[];
	from: MapRouteStop;
	stops: MapRouteStop[];
	to: MapRouteStop;
	travelMode: TravelMode;
	itineraryItemId: string | null;
}

export interface MapRouteStop {
	name: string;
	placeId: string | null;
	locationId: string | null;
	level: 0 | 1;
	iconId: string | null;
}

export interface PinnedLocation extends Taggable {
	readonly id: string;
	placeId: string;
	label: string;
	address: string;
	latitude: number;
	longitude: number;
	description?: string;
	imageUrls: string[];
	customInfo: Record<
		string,
		{
			value: string;
			iconId: string | null;
		}
	>;
}

export interface MapRouteTag {
	readonly id: string;
	name: string;
	color: string;
	iconId: string | null;
}
