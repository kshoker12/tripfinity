import { GridStack, type DDUIData } from "gridstack";
import { useSpring, AnimatePresence, motion } from "motion/react";
import { useContext, useEffect, type RefObject } from "react";
import MaterialIcon from "~/components/shared/MaterialIcon";
import { DashboardContext } from "./DashboardContext";
import { type DashboardWidgetType, supportedWidgetSizes, dashboardWidgetDimensions, makeDefaultDashboardConfig, makeDefaultDashboardWidgetConfigs } from "./shared";
import WidgetContainer from "./WidgetContainer";
import type { Optional } from "~/utils/types";

const WIDGETS_DRAWER_DODGE_OFFSET = '47vh';

type WidgetsDrawerProps = {};

export default function WidgetsDrawer(props: WidgetsDrawerProps) {
    const {
        config: dashboardConfig, setConfig: setDashboardConfig,
        isDraggingWidget,
        isWidgetsDrawerOpen, setIsWidgetsDrawerOpen
    } = useContext(DashboardContext)!;

    const widgetsConfig = dashboardConfig.widgets;

    const hasHiddenWidgets = Object.values(widgetsConfig).some((widgetConfig) => !widgetConfig);

    const dodgeOffset = useSpring('0vh', {
        stiffness: 300, damping: 30, mass: 2,
    });

    useEffect(() => {
        if (!isWidgetsDrawerOpen && isDraggingWidget) return;
        // the drag-n-drop should be set up every time widgets drawer opens
        setupWidgetsDragIn(
            () => {dodgeOffset.set(WIDGETS_DRAWER_DODGE_OFFSET)},
            () => { },
            () => {dodgeOffset.set('0vh')},
        );
    }, [isWidgetsDrawerOpen, isDraggingWidget]);

    const hasModifiedWidgetsLayout = JSON.stringify(widgetsConfig) === JSON.stringify(makeDefaultDashboardWidgetConfigs());

    return (<>
        <AnimatePresence mode='popLayout'>
            {/* FIXME: spring effect should ideally not overshoot and expose the bottom edge */}
            {(hasHiddenWidgets && isWidgetsDrawerOpen && !isDraggingWidget) && (
                <motion.div id='dashboard-widgets-drawer'
                    className="fixed bottom-0 self-center
                        flex-column w-fit min-w-[50vw] max-h-[60vh] z-50 px-5 pt-5
                        bg-white rounded-t-4xl panel-shadow select-none"
                    style={{ y: dodgeOffset }}
                    initial={{ opacity: 0, y: '10vh' }}
                    animate={{ opacity: 1, y: '0vh' }}
                    exit={{ opacity: 0, y: '10vh' }}
                >
                    <div className="flex justify-between">
                        <h1 className="font-medium text-xl">Add widgets</h1>
                        <div className="flex cursor-pointer text-2xl"
                            onClick={() => setIsWidgetsDrawerOpen(false)}>
                            <MaterialIcon id="close" />
                        </div>
                    </div>
                    <hr className="mt-5 border-gray-200 border-[0.5px]" />
                    <div className="flex-column gap-3 overflow-y-scroll">
                        {Object.entries(supportedWidgetSizes).flatMap(([widgetTypeKey, sizeLabels]) => {
                            const widgetType = widgetTypeKey as DashboardWidgetType;
                            const widgetConfig = widgetsConfig[widgetType];
                            // TODO: might be better to just allow multiple widget sizes in dashboard,
                            //       skipping visible widgets for now
                            if (widgetConfig) return [];
                            return (
                                <div key={`${widgetTypeKey}WidgetTemplateGroup`}
                                    className="flex-column">
                                    <div className="sticky top-0 z-[90] py-3 bg-white font-medium">{widgetTypeKey}</div>
                                    <div className="flex gap-10 px-10 py-3">
                                        {sizeLabels.map((sizeLabel) => {
                                            const { w, h } = dashboardWidgetDimensions[sizeLabel];
                                            return (
                                                <div key={`${widgetTypeKey}WidgetTemplate-${sizeLabel}`}
                                                    className="flex-col-center gap-3
                                                    [&_.grid-stack-item,&_.grid-stack-item-content]:h-full">
                                                    <motion.div style={{
                                                        width: `calc(${w} * 12vw)`,
                                                        height: `calc(${h} * 12vw)`,
                                                    }}
                                                        initial={{ opacity: 0, y: 20 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        whileHover={{ scale: 1.05 }}
                                                        whileTap={{ scale: 0.95 }}
                                                        onClickCapture={(event) => event.stopPropagation()}
                                                    >
                                                        <div className="grid-stack-item relative group"
                                                            gs-id={widgetTypeKey} gs-w={w} gs-h={h}
                                                        >
                                                            <WidgetContainer type={widgetType}
                                                                config={{ sizeLabel, position: null }}
                                                                resizingWidget={null}
                                                            />
                                                        </div>
                                                    </motion.div>
                                                    <p>{sizeLabel.toTitleCase()}</p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                        <div className="min-h-[7vh]" />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
        <div className="fixed bottom-5 self-center w-fit flex-row-center gap-5">
            <AnimatePresence mode='popLayout'>
                {(hasHiddenWidgets && !isWidgetsDrawerOpen && !isDraggingWidget) && (
                    <motion.div className="flex-row-center size-12 bg-white
                        rounded-full panel-shadow cursor-pointer text-2xl"
                        onClick={() => setIsWidgetsDrawerOpen(true)}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        layout
                    >
                        <MaterialIcon id='add' />
                    </motion.div>
                )}
            </AnimatePresence>
            <AnimatePresence mode='popLayout'>
                {(!hasModifiedWidgetsLayout && !isWidgetsDrawerOpen && !isDraggingWidget) && (
                    <motion.div className="flex-row-center size-12 bg-white
                        rounded-full panel-shadow cursor-pointer text-2xl"
                        onClick={() => setDashboardConfig(makeDefaultDashboardConfig())}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        layout
                    >
                        <MaterialIcon id='replay' />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    </>);
}

export function shouldAcceptWidgets(element: Element, gridStack: RefObject<Optional<GridStack>>) {
    // element will have the selector passed to GridStack.setupDragIn
    // element is .grid-stack-item and not .grid-stack-item-content
    // 1. all of gs-id, gs-w, and gs-h will need to be present
    const id = element.getAttribute('gs-id');
    const width = element.getAttribute('gs-w');
    const height = element.getAttribute('gs-h');

    // 2. element should have div.grid-stack-item-content as its direct first children
    const gridStackItemContent = element.children[0];
    const isItemContentValid = gridStackItemContent?.classList
        ?.contains('grid-stack-item-content');

    // 3. the widget has not been added yet
    const existingWidget = gridStack.current!.getGridItems()
        .some((gridItem) => gridItem.id === id);

    return (!!id &&
        Number.isInteger(Number.parseInt(width ?? '')) &&
        Number.isInteger(Number.parseInt(height ?? '')) &&
        isItemContentValid &&
        !existingWidget);
}

function setupWidgetsDragIn(
    onStart: (event: Event, ui: DDUIData) => void,
    onDrag: (event: Event, ui: DDUIData) => void,
    onEnd: (event: Event) => void
) {
    // FIXME: the new widget, while being dragged (before dropping), does not push the existing
    //        widgets around, and also the placeholder item is stuck at the position determined
    //        when the new widget item first enters the bounding box of the WidgetsView (.grid-stack)
    GridStack.setupDragIn('#dashboard-widgets-drawer .grid-stack-item', {
        helper(element) {
            const elementClone = element.children[0].cloneNode(true) as HTMLElement;
            // attach grid stack item attributes to grid-stack-item-content so the 'added' event
            // listener can later properly remove these DOM elements (will be added by GridStack)
            // and then properly update the widgetsConfig, otherwise the GridStackNode object will
            // have undefined id (when gs-id is missing) and use default grid width and height for
            // the new widget (gs-w="1" and gs-h="1")
            elementClone.setAttribute('gs-id', element.getAttribute('gs-id')!);
            elementClone.setAttribute('gs-w', element.getAttribute('gs-w')!);
            elementClone.setAttribute('gs-h', element.getAttribute('gs-h')!);
            return elementClone;
        },
        start(event, ui) {
            onStart(event, ui);
        },
        drag(event, ui) {
            onDrag(event, ui);
        },
        stop(event) {
            onEnd(event);
        },
    });
}
