import { createContext, useState } from 'react';
import { ButtonBase, IconButton, InputBase, inputBaseClasses, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import OverviewView from '~/components/modals/map/OverviewView';
import { RoutePlanner } from '~/components/modals/map/RoutePlanner';
import { type MapRoute, TravelMode } from '~/types/mapTypes';
import { v4 as uuid } from 'uuid';
import PrimaryTextButton from "~/components/PrimaryTextButton";
import {useAppDispatch} from "~/store/hooks";
import {addRoute} from "~/store/slices/mapSlice";
import {AnimatePresence, motion} from "motion/react";

type Props = {};

const templateRoute: MapRoute = {
	id: uuid(),
	name: '',
	description: '',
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
    const dispatch = useAppDispatch();

	const [searchBarInFocus, setSearchBarInFocus] = useState(false);
	const [isPlanningRoute, setIsPlanningRoute] = useState(false);
	const [selectedRoute, setSelectedRoute] = useState<MapRoute | null>(null);

    function planARoute() {
        setSelectedRoute(templateRoute);
        setIsPlanningRoute(true);
    }

    function cancelRoutePlanning() {
        setSelectedRoute(null);
        setIsPlanningRoute(false);
    }

    function saveRoutePlanning() {
        /* Validate and save draft route */
        dispatch(addRoute(selectedRoute));
        setSelectedRoute(null);
        setIsPlanningRoute(false);
    }

	return (
		<motion.div
			className={`absolute inset-y-6 left-6 w-2/5 min-w-[450px] z-0
			    flex flex-col gap-6 justify-between`}
            layout
		>
            <AnimatePresence mode="popLayout">
                {!isPlanningRoute && (
                    <motion.div className="flex flex-row gap-5 justify-between z-20"
                                initial={{ opacity: 0, y: -15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -15 }}
                    >
                        <SearchBar onFocusChange={setSearchBarInFocus} />
                        <AnimatePresence mode="popLayout">
                            {!searchBarInFocus && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <PrimaryTextButton text="Plan a Route" onClick={planARoute} />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                )}
            </AnimatePresence>
            <RouteSelectionContext.Provider value={{ selectedRoute, setSelectedRoute }}>
                <motion.div className={'grow bg-white rounded-4xl control-shadow overflow-y-auto z-10'} layout>
                    <AnimatePresence>
                        {isPlanningRoute ? <RoutePlanner /> : <OverviewView />}
                    </AnimatePresence>
                </motion.div>
            </RouteSelectionContext.Provider>
            <AnimatePresence mode="popLayout">
                {isPlanningRoute && (
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 15 }}>
                        <PlanRouteActionBar
                            onCancel={cancelRoutePlanning}
                            onSave={saveRoutePlanning}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
		</motion.div>
	);
}

const SearchBar = ({ onFocusChange }: { onFocusChange: (focused: boolean) => void }) => (
	<motion.div
		className={`flex flex-row gap-1 justify-between 
        size-full pl-6 pr-2 z-10
        bg-white rounded-full panel-shadow`}
        style={{ borderRadius: "50px" }}
        layout="size"
	>
        <motion.div className="size-full content-center" layout="position">
            <input type="search" placeholder="Search..." className="size-full text-lg focus:outline-none"
                   onFocus={() => onFocusChange(true)}
                   onBlur={() => onFocusChange(false)}
            />
        </motion.div>
        <motion.div layout="position">
            <IconButton onClick={() => {}} sx={{ color: 'gray' }} disableRipple>
                <SearchIcon fontSize="large" />
            </IconButton>
        </motion.div>
	</motion.div>
);

const PlanRouteActionBar = ({ onCancel, onSave }: { onCancel: () => void; onSave: () => void }) => (
	<div className="flex flex-row justify-between z-20">
		<div className="w-fit min-w-fit bg-white hover:bg-gray-100 rounded-full control-shadow transition-all">
			<button onClick={onCancel} className="size-full">
				<p className="mx-5 my-3 font-medium text-[1.1rem] text-gray-500">Cancel</p>
			</button>
		</div>
		<div className="w-fit min-w-fit button-primary rounded-full control-shadow">
			<button onClick={onSave} className="size-full">
				<p className="mx-5 my-3 font-medium text-[1.1rem] text-white">Save Route</p>
			</button>
		</div>
	</div>
);
