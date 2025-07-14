import { GridStack, type GridItemHTMLElement, type GridStackNode } from "gridstack";
import { motion, MotionConfig } from "motion/react";
import { memo, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import WidgetContainer from "./WidgetContainer";
import { DashboardContext } from "./DashboardContext";
import { dashboardWidgetDimensions, makeDefaultDashboardWidgetConfigs, supportedWidgetSizes, type DashboardWidgetsConfig, type DashboardWidgetType } from "./shared";
import { CustomGridStackEngine } from "./CustomGridStackEngine";
import MaterialIcon from "~/components/shared/MaterialIcon";
import type { Optional } from "~/utils/types";

type TestWidgetsViewProps = {};

export default memo(function WidgetsView(props: TestWidgetsViewProps) {
    const { gridStack, config: dashboardConfig, setConfig: setDashboardConfig } = useContext(DashboardContext)!;

    const [isDraggingWidget, setIsDraggingWidget] = useState(false);
    const [resizingWidget, setResizingWidget] = useState<Optional<DashboardWidgetType>>(null);

    function updateWidgetItems() {
        if (!gridStack.current) return;

        let abort = false;
        const newWidgetsConfig: DashboardWidgetsConfig = {
            Budget: null, Chat: null, Document: null, Gallery: null, Itineraries: null, Map: null
        };
        for (const gridItem of gridStack.current.getGridItems()) {
            const node = gridItem.gridstackNode!;
            const widgetType = node.id as DashboardWidgetType;
            const widgetSizeLabel = supportedWidgetSizes[widgetType].find((sizeLabel) => {
                const { w, h } = dashboardWidgetDimensions[sizeLabel];
                return node.w === w && node.h === h;
            });
            if (!widgetSizeLabel || node.x === undefined || node.y === undefined) {
                console.error("Invalid node encountered when updating widgets config:", node);
                abort = true;
                break;
            }
            newWidgetsConfig[widgetType] = {
                sizeLabel: widgetSizeLabel,
                position: { x: node.x, y: node.y },
            };
        }
        if (abort) return;

        setDashboardConfig({ ...dashboardConfig, widgets: newWidgetsConfig });
    }

    function beginDrag(event: Event, item: GridItemHTMLElement) {
        const customEngine = gridStack.current!.engine as CustomGridStackEngine;
        customEngine.beginDragging(event, item);
        setIsDraggingWidget(true);
    }

    function endDrag(event: Event, item: GridItemHTMLElement) {
        const customEngine = gridStack.current!.engine as CustomGridStackEngine;
        customEngine.endDragging();
        setIsDraggingWidget(false);
    }

    function beginResize(event: Event, item: GridItemHTMLElement) {
        const widgetType = item.gridstackNode!.id as DashboardWidgetType;
        setResizingWidget(widgetType);
    }

    function endResize(event: Event, item: GridItemHTMLElement) {
        setResizingWidget(null);
    }

    useEffect(() => {
        gridStack.current = GridStack.init({
            children: [],
            // column: 6,
            row: 3,
            margin: 8,
            resizable: {
                handles: 'se,s,e'
            },
            columnOpts: {
                breakpointForWindow: true,
                breakpoints: [{ w: 512, c: 2 }, { w: 800, c: 4 }, { w: 1100, c: 6 }, { w: 2160, c: 8 }, { w: Infinity, c: 12 }],
                layout: 'compact',
            },
            removable: '.grid-stack-trash',
            acceptWidgets: true,
            engineClass: CustomGridStackEngine
        });
        updateWidgetItems();
        // TODO: save widgets config to localStorage for restoration after reload

        gridStack.current!.on('change', updateWidgetItems);

        gridStack.current!.on('dragstart', beginDrag);
        gridStack.current!.on('dragstop', endDrag);

        gridStack.current!.on('resizestart', beginResize);
        gridStack.current!.on('resizestop', endResize);

        return () => {
            gridStack.current?.destroy();
        };
    }, []);

    return (
        <MotionConfig transition={{ type: 'spring', duration: 0.7 }}>
            <div className="grid-stack">
                {Object.entries(makeDefaultDashboardWidgetConfigs()).flatMap(([widgetTypeKey, widgetConfig]) => {
                    if (!widgetConfig) return [];

                    const widgetType = widgetTypeKey as DashboardWidgetType;
                    const { sizeLabel, position } = widgetConfig;
                    const { w, h } = dashboardWidgetDimensions[sizeLabel];

                    return (
                        <MotionCustomDiv key={widgetTypeKey} id={widgetTypeKey}
                            className="grid-stack-item relative group"
                            gs-id={widgetTypeKey}
                            gs-x={position?.x} gs-y={position?.y}
                            gs-w={w} gs-h={h}
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            exit={{ opacity: 0, scale: 0 }}
                        >
                            <WidgetContainer key={widgetTypeKey} type={widgetType}
                                resizingWidget={resizingWidget} />
                        </MotionCustomDiv>
                    );
                })}
            </div>
            <div className={`absolute inset-x-5 bottom-5 grid-stack-trash flex-row-center py-3 rounded-2xl bg-red-300
                    panel-shadow hover:bg-red-400 transition-all
                    ${isDraggingWidget ? 'opacity-100 scale-100 z-50' : 'opacity-0 scale-[98%] -z-10'}`}>
                <div className="flex gap-1 items-center font-medium text-white text-md">
                    <MaterialIcon id='delete' extraStyles="text-xl" />
                    Hide widget
                </div>
            </div>
        </MotionConfig>
    );
})

type GridStackItemProps = {
    children: ReactNode;
    [prop: string]: any;
};

const CustomDiv = ({ children, ...props }: GridStackItemProps) => {
    return <div {...props}>{children}</div>;
}

const MotionCustomDiv = motion.create(CustomDiv);
