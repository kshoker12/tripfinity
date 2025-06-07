import type { MapRoute } from '~/types/mapTypes';
import { Typography } from '@mui/material';
import CircleIcon from '@mui/icons-material/Circle';
import PlaceIcon from '@mui/icons-material/Place';
import TripOriginIcon from '@mui/icons-material/TripOrigin';
import { Fragment } from 'react';
import { TagsWall } from '~/components/modals/map/TagComponents';

type Props = {
	route: MapRoute;
};

export function RouteCard({ route }: Props) {
	return (
		<div className="flex flex-row bg-light-sage/60 p-5 rounded-2xl control-shadow">
			<div className="flex flex-col gap-3.5 w-1/3 p-3">
				<div className="h-full rounded-xl control-shadow">
					<img src={route.imageUrls[0]} alt={`Image: ${route.name}`} className="size-full object-cover rounded-xl" />
				</div>
				<TagsWall taggable={route} />
			</div>
			<div className="flex flex-col gap-2.5 w-2/3 px-5 py-3">
				<p className="font-bold text-2xl/7">{route.name}</p>
				<p className="text-xs/[1.15rem] paragraph-clamp">{route.description}</p>
				<StopsView route={route} />
			</div>
		</div>
	);
}

const StopsView = ({ route }: Props) => (
	<div className={`grid gap-0.5 grid-cols-[min-content_min-content_auto]`}>
		{[route.from, ...route.stops, route.to].map((stop, index) => (
			<Fragment key={index}>
				<div className={`row-start-${index + 1} col-start-1 justify-self-center`}>
					{stop.level ? (
						<span className="flex text-sm pt-1">
							<TripOriginIcon fontSize="inherit" />
						</span>
					) : (
						<span className="flex text-xl">
							<CircleIcon fontSize="inherit" />
						</span>
					)}
				</div>
				<span
					className={`row-start-${index + 1} col-start-2 flex justify-self-center
				    text-${stop.level ? 'sm' : 'xl'} ${stop.level ? 'pt-1' : ''}`}
				>
					<PlaceIcon fontSize="inherit" />
				</span>
				<span className={`row-start-${index + 1} col-start-3 flex`}>
					<Typography fontSize={`${stop.level ? '0.95' : '1.05'}rem`} lineHeight="1.4rem">
						{stop.name}
					</Typography>
				</span>
			</Fragment>
		))}
	</div>
);
