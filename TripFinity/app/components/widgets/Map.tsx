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
                transition-transform flex-row-center space-x-4 h-full w-full control-shadow p-2 rounded-xl
                bg-[linear-gradient(270deg,hsla(141,81%,87%,1)_0%,hsla(41,88%,75%,1)_50%,hsla(358,82%,71%,1)_100%)]"
                    onClick={() => setOpen(true)}
            >
                <i className="fas fa-solid fa-map text-4xl text-white" />
                <span className="text-3xl font-bold text-white">Map</span>
            </button>
        </APIProvider>
    );
}
