import {useAppSelector} from '~/store/hooks';
import {selectedSavedPlaces, selectPlannedRoutes} from '~/store/selectors/mapSelectors';
import type {MapPlace, MapRoute} from '~/types/mapTypes';
import {RouteCard} from '~/components/modals/map/overview/RouteCard';
import {PlaceCard} from '~/components/modals/map/overview/PlaceCard';
import {motion} from 'motion/react';
import {
    useMapAPIContext,
    useMapPlaceSelectionContext,
    useMapRouteSelectionContext,
    useMapSidePanelContext
} from "~/components/modals/map/Contexts";
import {SidePanelMode} from "~/components/modals/map/SidePanel";
import {useEffect} from "react";
import {useApiIsLoaded} from "@vis.gl/react-google-maps";

type Props = {};

export default function OverviewView(props: Props) {
	const plannedRoutes = useAppSelector(selectPlannedRoutes);
	const savedPlaces = useAppSelector(selectedSavedPlaces);

    const { map } = useMapAPIContext();
    const mapAPIIsLoaded = useApiIsLoaded();

    useEffect(() => {
        if (!mapAPIIsLoaded) return;

        let bounds = new google.maps.LatLngBounds();
        for (const savedPlace of savedPlaces) {
            bounds.extend(savedPlace.location);
        }
        map?.fitBounds(bounds, {
            left: 250,
            right: 250,
            top: 250,
            bottom: 250,
        });
    }, [mapAPIIsLoaded]);

	return (
        <motion.div className="flex flex-col" layout>
            <motion.div className="flex flex-col" layout>
                <div
                    className={`pt-10 pb-5 sticky inset-x-0 top-0 px-10 z-30
                    bg-[linear-gradient(180deg,rgba(255,255,255,1)_0%,rgba(255,255,255,1)_90%,rgba(255,255,255,0)_100%)]`}
                >
                    <p className="font-bold text-2xl">Planned Routes</p>
                </div>
                <PlannedRoutesCards routes={plannedRoutes} />
            </motion.div>

            <motion.div className="flex flex-col" layout>
                <div
                    className={`pt-10 pb-5 sticky inset-x-0 top-0 px-10 z-30
                    bg-[linear-gradient(180deg,rgba(255,255,255,1)_0%,rgba(255,255,255,1)_90%,rgba(255,255,255,0)_100%)]`}
                >
                    <p className="font-bold text-2xl">Pinned Places</p>
                </div>
                <SavedPlaceCards places={savedPlaces} />
                <div className="h-14"></div>
            </motion.div>
        </motion.div>
	);
}

const PlannedRoutesCards = ({ routes }: { routes: MapRoute[] }) => {
    const { setSelectedRoute } = useMapRouteSelectionContext();
    const { setMode } = useMapSidePanelContext();

    return (
        <div className="flex flex-col gap-8 px-8 mb-4">
            {routes.map((route) => (
                <RouteCard key={route.id} route={route} onClick={() => {
                    setSelectedRoute(route);
                    route ? setMode(SidePanelMode.RoutePlanner) : setMode(SidePanelMode.Overview);
                }} />
            ))}
        </div>
    );
}

const SavedPlaceCards = ({ places }: { places: MapPlace[] }) => {
    const { setSelectedPlace } = useMapPlaceSelectionContext();
    const { setMode } = useMapSidePanelContext();

    return (
        <div className="flex flex-col gap-8 px-8">
            {places.map((place) => (
                <PlaceCard key={place.id} place={place} onClick={(place) => {
                    setSelectedPlace(place);
                    place ? setMode(SidePanelMode.PlaceDetails) : setMode(SidePanelMode.Overview)
                }} />
            ))}
        </div>
    );
};
