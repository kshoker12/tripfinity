import { Typography } from '@mui/material';
import { useAppSelector } from '~/store/hooks';
import { selectPinnedLocations, selectPlannedRoutes } from '~/store/selectors/mapSelectors';
import type { MapRoute, PinnedLocation } from '~/types/mapTypes';
import { RouteCard } from '~/components/modals/map/RouteCard';
import { LocationCard } from '~/components/modals/map/LocationCard';
import { motion } from 'motion/react';

type Props = {};

export default function OverviewView(props: Props) {
	const plannedRoutes = useAppSelector(selectPlannedRoutes);
	const pinnedLocations = useAppSelector(selectPinnedLocations);

	return (
        <motion.div className="flex flex-col" exit={{ opacity: 0 }} layoutId="overviewView">
            <div className="flex flex-col">
                <div
                    className={`pt-10 pb-5 sticky inset-x-0 top-0 px-10 z-30
                    bg-[linear-gradient(180deg,rgba(255,255,255,1)_0%,rgba(255,255,255,1)_90%,rgba(255,255,255,0)_100%)]`}
                >
                    <p className="font-bold text-2xl">Planned Routes</p>
                </div>
                <PlannedRoutesCards routes={plannedRoutes} />
            </div>

            <div className="flex flex-col">
                <div
                    className={`pt-10 pb-5 sticky inset-x-0 top-0 px-10 z-30
                    bg-[linear-gradient(180deg,rgba(255,255,255,1)_0%,rgba(255,255,255,1)_90%,rgba(255,255,255,0)_100%)]`}
                >
                    <p className="font-bold text-2xl">Pinned Locations</p>
                </div>
                <PinnedLocationCards locations={pinnedLocations} />
                <div className="h-14"></div>
            </div>
        </motion.div>
	);
}

const PlannedRoutesCards = ({ routes }: { routes: MapRoute[] }) => (
	<div className="flex flex-col gap-8 px-8 mb-4">
		{routes.map((route) => (
			<RouteCard key={route.id} route={route} />
		))}
	</div>
);

const PinnedLocationCards = ({ locations }: { locations: PinnedLocation[] }) => (
	<div className="flex flex-col gap-8 px-8">
		{locations.map((location) => (
			<LocationCard key={location.id} location={location} />
		))}
	</div>
);
