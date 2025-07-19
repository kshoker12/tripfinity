import { memo, useContext } from "react";
import { motion } from "motion/react";
import { type DashboardWidgetInfo, type DashboardWidgetType } from './shared';
import BudgetWidget from "~/components/widgets/BudgetWidget";
import ChatWidget from "~/components/widgets/ChatWidget";
import DocumentWidget from "~/components/widgets/DocumentWidget";
import GalleryWidget from "~/components/widgets/GalleryWidget";
import ItinerariesWidget from "~/components/widgets/ItinerariesWidget";
import MapWidget from "~/components/widgets/MapWidget";
import { DashboardContext } from "./DashboardContext";
import type { Optional, ReactSetter } from "~/utils/types";

type WidgetContainerProps = {
    type: DashboardWidgetType;
    config: DashboardWidgetInfo;
    resizingWidget?: Optional<DashboardWidgetType>;
    setSelectedWidget?: ReactSetter<Optional<DashboardWidgetType>>;
};

export default memo(function WidgetContainer(props: WidgetContainerProps) {
    // this is kept for Tailwind CSS to resolve dynamic class names
    const sizeClasses = [
        "col-span-2 col-span-4 col-span-6",
        "row-span-2 row-span-4 row-span-6",
        "order-1 order-2 order-3 order-4 order-5 order-6"
    ];

    const { type, config, resizingWidget, setSelectedWidget } = props;

    function renderWidget() {
        switch (type) {
            case 'Budget':
                return <BudgetWidget config={config} />
            case 'Chat':
                return <ChatWidget config={config} />
            case 'Document':
                return <DocumentWidget config={config} />
            case 'Gallery':
                return <GalleryWidget config={config} />
            case 'Itineraries':
                return <ItinerariesWidget config={config} />
            case 'Map':
                return <MapWidget config={config} />
        }
    }

    return (
        <motion.div className="grid-stack-item-content
            cursor-pointer overflow-hidden
            control-shadow rounded-2xl"
            onClick={() => setSelectedWidget?.(type)}
            layout='position'
        >
            {resizingWidget === type ? <TransientGradientView type={type} /> : renderWidget()}
            <SEResizeHandle />
        </motion.div>
    );
});

type TransientGradientViewProps = {
    type: DashboardWidgetType;
};

function TransientGradientView({ type }: TransientGradientViewProps) {
    return (
        <motion.div className={`flex-row-center space-x-4 size-full p-2
            ${transientGradientStyle[type]}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        >
            <motion.i className={`fas fa-solid ${transientIcon[type]} text-4xl text-white`} />
        </motion.div>
    );
}

const transientGradientStyle: Record<DashboardWidgetType, string> = {
    Budget: "bg-gradient-to-r from-blue-500 via-teal-400 to-green-300",
    Chat: "",
    Document: "bg-gradient-to-r from-orange-600 via-amber-400 to-orange-200",
    Gallery: "bg-gradient-to-br from-purple-600 via-pink-400 to-blue-700",
    Itineraries: "bg-gradient-to-r from-yellow-400 to-lime-400",
    Map: "bg-[linear-gradient(270deg,hsla(141,81%,87%,1)_0%,hsla(41,88%,75%,1)_50%,hsla(358,82%,71%,1)_100%)]"
};

const transientIcon: Record<DashboardWidgetType, string> = {
    Budget: "fa-coins",
    Chat: "",
    Document: "fa-file-invoice",
    Gallery: "fa-image",
    Itineraries: "fa-calendar-days",
    Map: "fa-map"
};

const SEResizeHandle = () => (
    <span className="absolute bottom-2 right-2 scale-80
        opacity-0 group-hover:opacity-100 transition-all"
    >
        <svg width="21px" height="21px" viewBox="0 0 21 21" version="1.1" xmlns="http://www.w3.org/2000/svg">
            <g id="Page-1" stroke="none" strokeWidth="1" fill="none" fillRule="evenodd" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2.5,18.5 C5.31768683,18.5 8.68328934,18.5 12.5968075,18.5 C16.8211405,18.5 18.5,16.955473 18.5,12.8133943 C18.5,10.0520086 18.5,6.61421047 18.5,2.5" id="Path" stroke="#606060" strokeWidth="5"></path>
            </g>
        </svg>
    </span>
);