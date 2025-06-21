import type {MapPlace, MapRoute} from '~/types/mapTypes';
import CircleIcon from '@mui/icons-material/Circle';
import PlaceIcon from '@mui/icons-material/Place';
import TripOriginIcon from '@mui/icons-material/TripOrigin';
import { Fragment } from 'react';
import { TagsWall } from '~/components/modals/map/TagComponents';
import { motion } from 'motion/react';
import type {Optional} from "~/components/modals/map/shared";

type Props = {
    route: MapRoute;
    onClick: (route: Optional<MapRoute>) => void;
};

export function RouteCard({ route, onClick }: Props) {
	return (
		<motion.div className="flex flex-row bg-light-sage/60 p-5 rounded-xl control-shadow cursor-pointer"
                    whileHover={{ scale: 1.02, boxShadow: "0px 0px 8px 0px rgba(0, 0, 0, 0.5)" }}
                    onClick={() => onClick(route)}>
			<div className="flex flex-col gap-3.5 w-1/3 p-3">
				<div className="h-full rounded-xl control-shadow">
					<img src={route.images[0]} alt={`Image: ${route.name}`}
                         className="size-full object-cover rounded-xl" />
				</div>
				<TagsWall taggable={route} />
			</div>
			<div className="flex flex-col gap-2.5 w-2/3 px-5 py-3">
				<p className="font-bold text-[1.4rem]/7">{route.name}</p>
				<p className="text-xs/[1.15rem] paragraph-clamp">{route.description}</p>
				<StopsView route={route} />
			</div>
		</motion.div>
	);
}

const StopsView = ({ route }: Pick<Props, "route">) => (
	<div className={`grid gap-1 grid-cols-[min-content_min-content_auto]`}>
		{[route.from, ...route.stops, route.to].map((stop, index) => (
			<Fragment key={index}>
				<div className={`row-start-${index + 1} col-start-1 justify-self-center`}>
					{stop.level ? (
						<span className="flex text-sm pt-1">
							<TripOriginIcon fontSize="inherit" />
						</span>
					) : (
						<span className="flex text-lg">
							<CircleIcon fontSize="inherit" />
						</span>
					)}
				</div>
				<span
					className={`row-start-${index + 1} col-start-2 flex justify-self-center
				    text-${stop.level ? 'sm' : 'lg'} ${stop.level ? 'pt-1' : ''}`}
				>
					<PlaceIcon fontSize="inherit" />
				</span>
				<span className={`row-start-${index + 1} col-start-3 flex`} style={{
                    fontSize: stop.level ? "0.95rem" : "1.05rem",
                    lineHeight: "1.4rem"
                }}>
                    {stop.name}
				</span>
			</Fragment>
		))}
	</div>
);
