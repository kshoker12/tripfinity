import '~/components/modals/map/map-modal.css';
import { AdvancedMarker, APIProvider, Map, Pin } from '@vis.gl/react-google-maps';
import SidePanel from '~/components/modals/map/SidePanel';
import { useAppSelector } from '~/store/hooks';
import { selectPinnedLocations } from '~/store/selectors/mapSelectors';

const defaultMapCenter = {
	lat: 49.26368809128952,
	lng: -123.22259772262566,
};

export default function MapModal() {
	const pinnedLocations = useAppSelector(selectPinnedLocations);

	return (
		<div className="relative size-full">
			<APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY!}>
				<Map
					mapId={import.meta.env.VITE_GOOGLE_MAP_ID!}
					className="absolute inset-0 z-0"
					defaultZoom={14}
					defaultCenter={defaultMapCenter}
					isFractionalZoomEnabled
					fullscreenControl={false}
					streetViewControl={false}
					mapTypeControl={false}
					gestureHandling="greedy"
				>
					{pinnedLocations.map((location) => (
						<AdvancedMarker key={location.id} position={{ lat: location.latitude, lng: location.longitude }}>
							<Pin />
						</AdvancedMarker>
					))}
				</Map>
			</APIProvider>
			<SidePanel />
		</div>
	);
}
