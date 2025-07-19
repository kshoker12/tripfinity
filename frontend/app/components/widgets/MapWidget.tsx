import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { motion } from 'motion/react';
import { memo, useLayoutEffect, useRef, useState } from 'react';
import type { DashboardWidgetProps } from '~/routes/dashboard/Dashboard';
import { type DashboardWidgetSize } from '~/routes/dashboard/shared';
import { useAppSelector } from '~/store/hooks';
import { selectRoutes, selectSavedPlaces } from '~/store/selectors/mapSelectors';
import type { MapPlace, MapRoute } from '~/types/mapTypes';
import { debugLog } from '~/utils/helpers';
import type { Optional } from '~/utils/types';

export const mapPreviewSizes: DashboardWidgetSize[] = ['small', 'medium', 'large'];

export default function MapWidget({ config }: DashboardWidgetProps) {
	const savedPlaces = useAppSelector(selectSavedPlaces);
	const routes = useAppSelector(selectRoutes);

	function renderPreview() {
		switch (config.sizeLabel) {
			case 'small':
			case 'medium':
			case 'large':
				// TODO: give user the option to select route to preview
				return <MapLocationsWidget savedPlaces={savedPlaces} />;
			// return <MapRoutesWidget route={routes[0]} />;
		}
	}

	return (
		<motion.div className="flex-row-center space-x-4 size-full"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
		>
			{renderPreview()}
		</motion.div>
	);
}

type MapLocationsWidgetProps = {
	// config: DashboardWidgetProps['config'];
	savedPlaces: MapPlace[];
};

const MapLocationsWidget = memo(function ({ /* config, */ savedPlaces }: MapLocationsWidgetProps) {
	// const { sizeLabel } = config;
	// const { w, h } = dashboardWidgetDimensions[sizeLabel];
	const coreLibrary = useMapsLibrary('core');

	const [mapsEmbedUrl, setMapsEmbedUrl] = useState<Optional<string>>(null);

	useLayoutEffect(() => {
		// debugLog("Mounting location widget preview with new saved places");
		if (!coreLibrary) return;

		let bounds = new coreLibrary.LatLngBounds();
		for (const savedPlace of savedPlaces) {
			bounds.extend(savedPlace.location);
		}
		const centerLiteral: google.maps.LatLngLiteral = {
			lat: bounds.getCenter().lat(),
			lng: bounds.getCenter().lng(),
		};

		setMapsEmbedUrl(createMapsEmbedUrl({
			embedMode: 'view',
			center: `${centerLiteral.lat},${centerLiteral.lng}`,
			zoom: 12,
		}));
	}, [coreLibrary, savedPlaces]);

	// const staticMapUrl = createStaticMapsUrl({
	// 	apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
	// 	mapId: import.meta.env.VITE_GOOGLE_MAPS_MAP_ID,
	// 	center: centerLiteral,
	// 	width: 100,
	// 	height: 100,
	// });

	return (
		// <StaticMap url={staticMapUrl} className='size-full' />
		mapsEmbedUrl && (
			<motion.iframe src={mapsEmbedUrl}
				className='-z-10' width='100%' height='100%'
				referrerPolicy='no-referrer-when-downgrade'
				initial={{ opacity: 0, scale: 0 }}
				animate={{ opacity: 1, scale: 1 }}
				exit={{ opacity: 0, scale: 0 }}
			/>
		)
	);
});

type MapRoutesWidgetProps = {
	route: MapRoute;
};

function MapRoutesWidget({ route }: MapRoutesWidgetProps) {
	const coreLibrary = useMapsLibrary('core');

	const [mapsEmbedUrl, setMapsEmbedUrl] = useState<Optional<string>>(null);

	useLayoutEffect(() => {
		// debugLog("Mounting location widget preview with new routes");
		if (!coreLibrary) return;

		console.log(route)

		// include waypoints for preview
		const waypoints = route.stops.map((stop) => `place_id:${stop.googlePlaceId}`);
		// the directions only support up to 20 waypoints
		if (waypoints.length > 20) {
			waypoints.splice(20, waypoints.length - 20);
		}

		const mapsEmbedUrl = createMapsEmbedUrl({
			embedMode: 'directions',
			origin: `place_id:${route.from.googlePlaceId}`,
			waypoints: waypoints.join('|'),
			destination: `place_id:${route.to.googlePlaceId}`,
			mode: route.travelMode.toLowerCase(),
		});
		setMapsEmbedUrl(mapsEmbedUrl);
	}, [coreLibrary, route]);

	return (
		mapsEmbedUrl && (
			<motion.iframe src={mapsEmbedUrl}
				width='100%' height='100%'
				referrerPolicy='no-referrer-when-downgrade'
				initial={{ opacity: 0, scale: 0 }}
				animate={{ opacity: 1, scale: 1 }}
				exit={{ opacity: 0, scale: 0 }}
			/>
		)
	);
}

type MapsEmbedOptions = {
	embedMode?: 'place' | 'view' | 'directions' | 'streetview' | 'search';
	placeIds?: string[];
	[paramKey: string]: any;
};

function createMapsEmbedUrl(options: MapsEmbedOptions) {
	const { embedMode, placeIds, ...params } = options;
	const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
	let url = `https://www.google.com/maps/embed/v1/${embedMode ?? 'view'}?key=${apiKey}`;
	for (const [paramKey, value] of Object.entries(params)) {
		const urlParamValue = encodeURIComponent(value as string);
		url = `${url}&${paramKey}=${urlParamValue}`;
	}
	return url;
}
