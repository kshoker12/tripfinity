import {useState} from "react";
import DashboardModal from "../DashboardModal";
import MapModal from "../modals/map/MapModal";
import {APIProvider} from "@vis.gl/react-google-maps";

export default function Map() {
    const [open, setOpen] = useState(false);

	return (
        <APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY!}>
            <DashboardModal open={open} setOpen={setOpen}>
                <MapModal />
            </DashboardModal>
            <button className="ease-in-out duration-200 transform hover:scale-102
                transition-transform flex-row-center space-x-4 h-full w-full control-shadow p-2 rounded-xl "
                    onClick={() => setOpen(true)}
            >
                <span className="text-3xl font-bold text-black">Map</span>
            </button>
        </APIProvider>
	);
}
