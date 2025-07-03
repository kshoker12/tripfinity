import type { MapRouteTag, Taggable } from '~/types/mapTypes';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import { Typography } from '@mui/material';
import { useAppSelector } from '~/store/hooks';
import { selectRouteTags } from '~/store/selectors/mapSelectors';
import MaterialIcon from '~/components/shared/MaterialIcon';

type Props = {
	taggable: Taggable;
};

export function TagPill({ tag }: { tag: MapRouteTag }) {
	return (
		<span
			className={`flex gap-1 items-center
            size-fit px-2.5 py-0.5
            rounded-xl shadow-[0_0_6px_0_rgba(0,0,0,0.25)] 
            text-[0.8rem] overflow-clip whitespace-nowrap text-ellipsis`}
			style={{ backgroundColor: tag.color }}
		>
			<MaterialIcon id={tag.iconId ?? "sell"} fill />
			<Typography fontSize="inherit">{tag.name}</Typography>
		</span>
	);
}

export function TagsWall({ taggable }: Props) {
	return (
		taggable.tags.length > 0 && (
			<div className="flex flex-wrap content-start gap-2 size-full mb-1">
				{taggable.tags.map((tag) => <TagPill key={tag._id} tag={tag} />)}
			</div>
		)
	);
}
