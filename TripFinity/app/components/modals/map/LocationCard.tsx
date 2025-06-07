import type { PinnedLocation } from '~/types/mapTypes';
import { Typography } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import InfoIcon from '@mui/icons-material/Info';
import { TagsWall } from '~/components/modals/map/TagComponents';

type Props = {
	location: PinnedLocation;
};

export function LocationCard({ location }: Props) {
	return (
		<div className="flex flex-row rounded-4xl control-shadow">
			<div className="flex flex-col w-1/3">
				<img src={location.imageUrls[0]} alt={`Image: ${location.label}`} className="size-full object-cover rounded-l-4xl" />
			</div>
			<div className="flex flex-col gap-1 w-full px-6 pt-4 pb-5 bg-light-beige/60 rounded-r-4xl">
				<Typography fontWeight="bold" fontSize="1.2rem">
					{location.label}
				</Typography>
				<TagsWall taggable={location} />
				<div className="flex flex-row gap-2 items-center text-sm">
					<LocationOnIcon fontSize="inherit" />
					<Typography fontSize="inherit">{location.address}</Typography>
				</div>
				{Object.keys(location.customInfo).map((key) => (
					<div key={key} className="flex flex-row gap-2 items-center text-sm">
						<InfoIcon fontSize="inherit" />
						<Typography fontSize="inherit">{location.customInfo[key].value}</Typography>
					</div>
				))}
			</div>
		</div>
	);
}
