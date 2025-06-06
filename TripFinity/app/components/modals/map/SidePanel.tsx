import { createContext, useState } from 'react';
import { ButtonBase, IconButton, InputBase, inputBaseClasses, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import OverviewView from '~/components/modals/map/OverviewView';
import { RouterPlanner } from '~/components/modals/map/RouterPlanner';
import { type MapRoute, TravelMode } from '~/types/mapTypes';
import { v4 as uuid } from 'uuid';

type Props = {};

const templateRoute: MapRoute = {
	id: uuid(),
	name: '',
	description: 'Description...',
	tagIds: [],
	imageUrls: [],
	from: {
		name: '',
		placeId: null,
		locationId: null,
		level: 0,
		iconId: null,
	},
	stops: [],
	to: {
		name: '',
		placeId: null,
		locationId: null,
		level: 0,
		iconId: null,
	},
	travelMode: TravelMode.walking,
	itineraryItemId: null,
};

export const RouteSelectionContext = createContext<{
	selectedRoute: MapRoute | null;
	setSelectedRoute: (route: MapRoute | null) => void;
} | null>(null);

export default function SidePanel(props: Props) {
	const [searchBarInFocus, setSearchBarInFocus] = useState(false);
	const [isPlanningRoute, setIsPlanningRoute] = useState(false);
	const [selectedRoute, setSelectedRoute] = useState<MapRoute | null>(null);

	return (
		<div
			className={`absolute inset-y-6 left-6 w-2/5 min-w-[450px] z-0
		    flex flex-col gap-6 justify-between`}
		>
			{!isPlanningRoute && (
				<div className="flex flex-row gap-5 justify-between z-20">
					<SearchBar onFocusChange={setSearchBarInFocus} />
					{!searchBarInFocus && (
						<PlanRouteButton
							onClick={() => {
								setSelectedRoute(templateRoute);
								setIsPlanningRoute(true);
							}}
						/>
					)}
				</div>
			)}
			<RouteSelectionContext.Provider value={{ selectedRoute, setSelectedRoute }}>
				<div className={'grow bg-white rounded-4xl control-shadow overflow-y-auto z-10'}>{isPlanningRoute ? <RouterPlanner /> : <OverviewView />}</div>
				{isPlanningRoute && (
					<PlanRouteActionBar
						onCancel={() => {
							setSelectedRoute(null);
							setIsPlanningRoute(false);
						}}
						onSave={() => {
							/* Validate and save draft route */
							setSelectedRoute(null);
							setIsPlanningRoute(false);
						}}
					/>
				)}
			</RouteSelectionContext.Provider>
		</div>
	);
}

const SearchBar = ({ onFocusChange }: { onFocusChange: (focused: boolean) => void }) => (
	<div
		className={`flex flex-row gap-1 justify-between 
        size-full pl-6 pr-2
        bg-white rounded-4xl control-shadow`}
	>
		<InputBase
			placeholder="Search..."
			sx={{
				width: '100%',
				fontSize: '1.1rem',
				[`& .${inputBaseClasses.input}`]: {
					paddingBottom: 0.2,
				},
			}}
			onFocus={() => onFocusChange(true)}
			onBlur={() => onFocusChange(false)}
		/>
		<IconButton onClick={() => {}} sx={{ color: 'gray' }} disableRipple>
			<SearchIcon fontSize="large" />
		</IconButton>
	</div>
);

const PlanRouteButton = ({ onClick }: { onClick: () => void }) => (
	<div className="w-fit min-w-fit text-white bg-[#82ab80] hover:bg-[#658063] rounded-4xl control-shadow">
		<button onClick={onClick} className="size-full">
			<span className="mx-5 font-medium text-[1rem]">Plan a Route</span>
		</button>
	</div>
);

const PlanRouteActionBar = ({ onCancel, onSave }: { onCancel: () => void; onSave: () => void }) => (
	<div className="flex flex-row justify-between z-20">
		<div className="w-fit min-w-fit bg-white hover:bg-gray-100 rounded-4xl control-shadow">
			<button onClick={onCancel} className="size-full">
				<p className="mx-5 my-3 font-medium text-[1.1rem] text-gray-500">Cancel</p>
			</button>
		</div>
		<div className="w-fit min-w-fit bg-[#82ab80] hover:bg-[#658063] rounded-4xl control-shadow">
			<button onClick={onSave} className="size-full">
				<p className="mx-5 my-3 font-medium text-[1.1rem] text-white">Save Route</p>
			</button>
		</div>
	</div>
);
