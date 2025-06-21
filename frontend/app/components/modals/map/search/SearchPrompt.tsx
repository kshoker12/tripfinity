import { motion } from "motion/react";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import IcecreamIcon from "@mui/icons-material/Icecream";
import HotelIcon from "@mui/icons-material/Hotel";
import MuseumIcon from "@mui/icons-material/Museum";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import {sidePanelContentLayoutId} from "~/components/modals/map/shared";

type Props = {};

export function SearchPrompt(props: Props) {
    return (
        <motion.div className="flex flex-col py-10" exit={{ opacity: 0 }} layoutId={sidePanelContentLayoutId}>
            <motion.div layout>
                <h3 className="px-10 text-2xl font-bold">Browse by categories</h3>
                <CategoryCards />
            </motion.div>
        </motion.div>
    );
}

const CategoryCards = () => (
    <div className="flex flex-row flex-wrap gap-4 px-10 py-4">
        {[
            { label: "Restaurant", icon: <RestaurantIcon /> },
            { label: "Snack", icon: <IcecreamIcon /> },
            { label: "Hotel", icon: <HotelIcon /> },
            { label: "Museum", icon: <MuseumIcon /> },
            { label: "Gas", icon: <LocalGasStationIcon /> }
        ].map(({ label, icon }) => (
            <motion.button key={label}
                    className="bg-light-sage rounded-2xl control-shadow" whileHover={{ scale: 1.05 }}>
                <div className="flex flex-col items-center px-4 py-2">
                    {icon}
                    {label}
                </div>
            </motion.button>
        ))}
    </div>
);
