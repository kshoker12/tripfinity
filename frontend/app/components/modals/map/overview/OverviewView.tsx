import CloseIcon from '@mui/icons-material/Close';
import { useApiIsLoaded } from '@vis.gl/react-google-maps';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useMapAPIContext } from '~/components/modals/map/Contexts';
import { PlaceCard } from '~/components/modals/map/overview/PlaceCard';
import { RouteCard } from '~/components/modals/map/overview/RouteCard';
import { SidePanelMode } from '~/components/modals/map/SidePanel';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectRoutes, selectSavedPlaces } from '~/store/selectors/mapSelectors';
import { deleteRoutes, setSelectedPlace, setSidePanelMode } from '~/store/slices/mapSlice';
import type { MapPlace, MapRoute } from '~/types/mapTypes';

export type OverviewViewProps = {
	setEditorRoute: (route: MapRoute) => void;
};

export default function OverviewView({ setEditorRoute }: OverviewViewProps) {
	const dispatch = useAppDispatch();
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
					<PlannedRoutesCards
						routes={routes} setEditorRoute={setEditorRoute}
						deleteRoute={(route) => dispatch(deleteRoutes([route._id!]))}
					/>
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
	routes: MapRoute[];
	setEditorRoute: (route: MapRoute) => void;
	deleteRoute: (route: MapRoute) => void;
}) => {
	const { routes, setEditorRoute, deleteRoute } = props;

	return (
		<motion.div className={`relative flex-column gap-8
			px-8 mb-4 ${routes.length > 0 ? 'mt-3' : ''}`}
			layout
		>
			<AnimatePresence mode="popLayout">
				{routes.map((route, index) => (
					<motion.div key={route._id} className="relative group rounded-xl"
						initial={{ scale: 0.9, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						exit={{ scale: 0.9, opacity: 0 }}
						whileHover={{ scale: 1.02, boxShadow: '0px 0px 8px 0px rgba(0, 0, 0, 0.5)' }}
						layout
					>
						<RouteCard route={route} onClick={() => setEditorRoute(route)} />
						<button className="absolute -top-3 -right-3 flex p-1
							rounded-full bg-red-400 text-white font-bold text-xl
							opacity-0 group-hover:opacity-100 hover:bg-red-500 transition-all"
							onClick={() => {
								if (confirm("Are you sure you want to delete this route? This cannot be undone.")) {
									deleteRoute(route);
								}
							}}
						>
							<CloseIcon fontSize='inherit' />
						</button>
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
