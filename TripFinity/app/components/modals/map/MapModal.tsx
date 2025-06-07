import '~/components/modals/map/map-modal.css';
import { AdvancedMarker, APIProvider, Map, Pin } from '@vis.gl/react-google-maps';
import SidePanel from '~/components/modals/map/SidePanel';
import { useAppSelector } from '~/store/hooks';
import { selectPinnedLocations } from '~/store/selectors/mapSelectors';

const defaultMapCenter = {
    lat: 49.26541558534649, lng: -123.26037529257341
};

export default function MapModal() {
	const pinnedLocations = useAppSelector(selectPinnedLocations);

	return (
		<div className="relative size-full">
            <Map
                mapId={import.meta.env.VITE_GOOGLE_MAP_ID!}
                className="absolute inset-0 z-0"
                defaultZoom={14.5}
                defaultCenter={defaultMapCenter}
                isFractionalZoomEnabled
                fullscreenControl={false}
                streetViewControl={false}
                mapTypeControl={false}
                cameraControl={false}
                gestureHandling="greedy"
            >
                {pinnedLocations.map((location) => (
                    <AdvancedMarker key={location.id} position={{ lat: location.latitude, lng: location.longitude }}>
                        <Pin />
                    </AdvancedMarker>
                ))}
            </Map>
			<SidePanel />
		</div>
	);
}
