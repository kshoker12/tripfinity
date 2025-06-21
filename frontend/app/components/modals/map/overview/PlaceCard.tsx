import type { MapPlace } from '~/types/mapTypes';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import InfoIcon from '@mui/icons-material/Info';
import { TagsWall } from '~/components/modals/map/TagComponents';
import { motion } from 'motion/react';
import type {Optional} from "~/components/modals/map/shared";

type Props = {
	place: MapPlace;
    onClick: (place: Optional<MapPlace>) => void;
};

export function PlaceCard({ place, onClick }: Props) {
	return (
		<motion.div className="flex flex-row rounded-xl control-shadow cursor-pointer"
                    whileHover={{ scale: 1.02, boxShadow: "0px 0px 10px 0px rgba(0, 0, 0, 0.5)" }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onClick(place)}>
			<div className="w-1/3">
                <img src={place.images[0]} alt={`Image: ${place.name}`}
                     className="size-full object-cover rounded-l-xl" />
			</div>
			<div className="flex flex-col gap-1 w-full px-6 pt-4 pb-5 bg-light-beige/60 rounded-r-xl">
                <p className="font-bold text-lg">{place.name}</p>
                <TagsWall taggable={place} />
                <div className="flex flex-row gap-2 items-start text-sm">
                    <span><LocationOnIcon fontSize="inherit" /></span>
                    <p className="text-inherit">{place.address}</p>
                </div>
                {Object.keys(place.customInfo).map((key) => (
                    <div key={key} className="flex flex-row gap-2 items-center text-sm">
                        <span><InfoIcon fontSize="inherit" /></span>
                        <p className="text-inherit">{place.customInfo[key].value}</p>
                    </div>
                ))}
			</div>
		</motion.div>
	);
}
