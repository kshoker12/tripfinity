import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectSavedPlaces, selectRoutes } from '~/store/selectors/mapSelectors';
import type { MapPlace, MapRoute } from '~/types/mapTypes';
import { RouteCard } from '~/components/modals/map/overview/RouteCard';
import { PlaceCard } from '~/components/modals/map/overview/PlaceCard';
import { AnimatePresence, motion } from 'motion/react';
import { useMapAPIContext } from '~/components/modals/map/Contexts';
import { SidePanelMode } from '~/components/modals/map/SidePanel';
import { useEffect } from 'react';
import { useApiIsLoaded } from '@vis.gl/react-google-maps';
import { setSelectedPlace, setSelectedRoute, setSidePanelMode } from '~/store/slices/mapSlice';

export type OverviewViewProps = {
	setEditorRoute: (route: MapRoute) => void;
};

export default function OverviewView({ setEditorRoute }: OverviewViewProps) {
	const routes = useAppSelector(selectRoutes);
	const savedPlaces = useAppSelector(selectSavedPlaces);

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
		<motion.div className="flex flex-col size-full" layout>
			{routes.length === 0 && savedPlaces.length === 0 && (
				<div className="flex size-full justify-center items-center">
					No saved routes or places, start searching!
				</div>
			)}

			{routes.length > 0 && (
				<motion.div className="flex flex-col" layout>
					<motion.div
						className={`pt-10 pb-5 sticky inset-x-0 top-0 px-10 z-30
						bg-[linear-gradient(180deg,rgba(255,255,255,1)_0%,rgba(255,255,255,1)_90%,rgba(255,255,255,0)_100%)]`}
						layout
					>
						<p className="font-bold text-2xl">Planned Routes</p>
					</motion.div>
					<PlannedRoutesCards routes={routes} setEditorRoute={setEditorRoute} />
				</motion.div>
			)}

			{savedPlaces.length > 0 && (
				<motion.div className="flex flex-col" layout>
					<motion.div
						className={`pt-10 pb-5 sticky inset-x-0 top-0 px-10 z-30
						bg-[linear-gradient(180deg,rgba(255,255,255,1)_0%,rgba(255,255,255,1)_90%,rgba(255,255,255,0)_100%)]`}
						layout
					>
						<p className="font-bold text-2xl">Saved Places</p>
					</motion.div>
					<SavedPlaceCards places={savedPlaces} />
					<div className="h-14"></div>
				</motion.div>
			)}
		</motion.div>
	);
}

const PlannedRoutesCards = (props: {
	routes: MapRoute[],
	setEditorRoute: (route: MapRoute) => void
}) => {
	const { routes, setEditorRoute } = props;

	return (
		<motion.div className="relative flex-column gap-8 px-8 mb-4" layout>
			<AnimatePresence mode="popLayout">
				{routes.map((route, index) => (
					<motion.div key={index} initial={{ scale: 0.9, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						exit={{ scale: 0.9, opacity: 0 }}
					>
						<RouteCard route={route} onClick={() => setEditorRoute(route)} />
					</motion.div>
				))}
			</AnimatePresence>
		</motion.div>
	);
};

const SavedPlaceCards = ({ places }: { places: MapPlace[] }) => {
	const dispatch = useAppDispatch();

	return (
		<motion.div className="relative flex-column gap-8 px-8" layout>
			<AnimatePresence mode="popLayout">
				{places.map((place) => (
					<motion.div key={place._id}
						initial={{ scale: 0.9, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						exit={{ scale: 0.9, opacity: 0 }}
					>
						<PlaceCard
							place={place}
							onClick={(place) => {
								dispatch(setSelectedPlace(place));
								dispatch(place ? (
									setSidePanelMode(SidePanelMode.PlaceDetails)
								) : (
									setSidePanelMode(SidePanelMode.Overview)
								));
							}}
						/>
					</motion.div>
				))}
			</AnimatePresence>
		</motion.div>
	);
};
