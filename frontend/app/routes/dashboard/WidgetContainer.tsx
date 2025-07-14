import { useContext } from "react";
import { motion } from "motion/react";
import { type DashboardWidgetType } from './shared';
import BudgetWidget from "~/components/widgets/BudgetWidget";
import ChatWidget from "~/components/widgets/ChatWidget";
import DocumentWidget from "~/components/widgets/DocumentWidget";
import GalleryWidget from "~/components/widgets/GalleryWidget";
import ItinerariesWidget from "~/components/widgets/ItinerariesWidget";
import MapWidget from "~/components/widgets/MapWidget";
import { DashboardContext } from "./DashboardContext";

type WidgetContainerProps = {
    type: DashboardWidgetType;
    hideSizeOptions?: boolean;
};

export default function WidgetContainer({ type, hideSizeOptions }: WidgetContainerProps) {
    // this is kept for Tailwind CSS to resolve dynamic class names
    const sizeClasses = [
        "col-span-2 col-span-4 col-span-6",
        "row-span-2 row-span-4 row-span-6",
        "order-1 order-2 order-3 order-4 order-5 order-6"
    ];

    const { config: dashboardConfig, setSelectedWidget } = useContext(DashboardContext)!;

    const config = dashboardConfig.widgets[type]!;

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
            onClick={() => setSelectedWidget(type)}
        >
            {renderWidget()}
            <SEResizeHandle />
        </motion.div>
    );
}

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
