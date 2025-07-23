import { GridStack, type GridItemHTMLElement, type GridStackNode, type GridStackOptions } from "gridstack";
import { useContext, useEffect, useLayoutEffect } from "react";
import WidgetContainer from "./WidgetContainer";
import { DashboardContentContext } from "./contexts/DashboardContentContext";
import { dashboardWidgetDimensions, MotionGridItemDiv, supportedWidgetSizes, type DashboardWidgetsConfig, type DashboardWidgetType } from "./shared";
import { CustomGridStackEngine } from "./gridstack/CustomGridStackEngine";
import { debugLog } from "~/utils/helpers";
import { LayoutGroup } from "motion/react";
import { shouldAcceptWidgets } from "./WidgetsDrawer";
import { isLayoutValid, layoutToString } from "./gridstack/GridStackHelpers";
import { DashboardConfigContext } from "./contexts/DashboardConfigContext";

type TestWidgetsViewProps = {};

const widgetsViewResponsiveBreakpoints = [
    { w: 512, c: 2 },
    { w: 800, c: 4 },
    { w: 1400, c: 6 },
    { w: 2160, c: 8 },
    { w: Infinity, c: 12 }
];

export default function WidgetsView(props: TestWidgetsViewProps) {
    const { dashboardConfig, setDashboardConfig } = useContext(DashboardConfigContext)!;
    const {
        gridStack,
        widgetInDrag, setWidgetInDrag,
        widgetInResize, setWidgetInResize,
        setIsWidgetsDrawerOpen,
        setSelectedWidget
    } = useContext(DashboardContentContext)!;

    const widgetsConfig = dashboardConfig.widgets;

    function initializeGridStack(gridStackOptions: GridStackOptions = {}) {
        gridStack.current = GridStack.init({
            minRow: 3,
            margin: 8,
            resizable: { handles: 'se,s,e' },
            acceptWidgets: (element) => shouldAcceptWidgets(element, gridStack),
            removable: '.grid-stack-trash',
            engineClass: CustomGridStackEngine,
            columnOpts: {
                breakpointForWindow: true,
                breakpoints: widgetsViewResponsiveBreakpoints,
                layout: 'list'
            },
            ...gridStackOptions
        });
    }

    function registerGridStackEventListeners() {
        gridStack.current!.offAll();

        gridStack.current!.on('added', (event, nodes) => updateWidgetsConfig(event, nodes, true));
        gridStack.current!.on('removed', (event, nodes) => updateWidgetsConfig(event, nodes));
        // when a widget is being dropped, always attempt to close the widgets drawer
        gridStack.current!.on('dropped', () => setIsWidgetsDrawerOpen(false));

        gridStack.current!.on('dragstart', beginDrag);
        gridStack.current!.on('drag', onDrag);
        gridStack.current!.on('dragstop', endDrag);

        gridStack.current!.on('resizestart', beginResize);
        gridStack.current!.on('resizestop', endResize);
    }

    function syncGridStack(widgetsConfig: DashboardWidgetsConfig) {
        if (!gridStack.current) return;

        debugLog(`Syncing layout:\n\n${layoutToString(widgetsConfig)}`);

        // deregister all event listeners so that makeWidget does not trigger change/added/removed
        // event again, which then triggers another state change, resulting in an infinite loop
        gridStack.current!.offAll();

        // notify GridStack make and register the widgets (especially the newly-added ones)
        // NOTE that the order in which they are made does matter

        gridStack.current!.batchUpdate();
        for (const [widgetTypeKey, widgetConfig] of Object.entries(widgetsConfig)) {
            if (!widgetConfig) continue;
            gridStack.current!.makeWidget(widgetTypeKey);
        }

        gridStack.current!.load(Object.entries(widgetsConfig).flatMap(([widgetTypeKey, widgetConfig]) => {
            if (!widgetConfig) return [];
            const { sizeLabel, position } = widgetConfig;
            return {
                id: widgetTypeKey,
                ...position,
                ...dashboardWidgetDimensions[sizeLabel]
            };
        }), false);

        gridStack.current!.batchUpdate(false);

        // the event handlers capture and thus depend on widgetsConfig, hence they should be
        // re-registered every time the component re-renders due to changes to widgetsConfig,
        // and this should be done after updating the widgets info to avoid infinite loop
        registerGridStackEventListeners();

        // TODO: test if reinitializing the gridstack is a better/viable option
    }

    function updateWidgetsConfig(event: Event, nodes: GridStackNode[], added: boolean = false) {
        let abort = false;
        const newWidgetsConfig: DashboardWidgetsConfig = {
            Budget: null, Chat: null, Document: null, Gallery: null, Itineraries: null, Map: null
        };
        for (const item of gridStack.current!.getGridItems()) {
            const node = item.gridstackNode;
            if (node === undefined || !node.id) continue;
            const widgetType = node.id as DashboardWidgetType;
            const widgetSizeLabel = supportedWidgetSizes[widgetType].find((sizeLabel) => {
                const { w, h } = dashboardWidgetDimensions[sizeLabel];
                return node.w === w && node.h === h;
            });
            if (!widgetSizeLabel || node.x === undefined || node.y === undefined) {
                console.error("Invalid node encountered when updating widgets config:", item);
                abort = true;
                break;
            }
            newWidgetsConfig[widgetType] = {
                sizeLabel: widgetSizeLabel,
                position: { x: node.x, y: node.y },
            };
        }
        if (abort) return;

        // FIXME: a better workflow might be necessary to ensure robustness

        // when new widgets are added, undo the DOM manipulation done by GridStack
        // instead, let React render the proper widget container
        if (added) {
            for (const node of nodes) {
                const widgetType = node.id as DashboardWidgetType;
                const widgetSizeLabel = supportedWidgetSizes[widgetType].find((sizeLabel) => {
                    const { w, h } = dashboardWidgetDimensions[sizeLabel];
                    return node.w === w && node.h === h;
                })!;
                newWidgetsConfig[widgetType] = {
                    sizeLabel: widgetSizeLabel,
                    position: { x: node.x!, y: node.y! },
                };
                if (node.el) {
                    // use the base implementation to actually remove the DOM element added by
                    // GridStack, which is safe to do since it's not tracked by React
                    // this should not trigger 'removed' event to avoid unintended state changes
                    gridStack.current!._removeWidget(node.el, true, false);
                } else {
                    console.error('A node was added via drag-n-drop but no DOM element was found:', node);
                }
            }
        }

        // const serializedLayout = gridStack.current!.save(false) as GridStackWidget[];
        // debugLog(`Serialized layout:\n\n${layoutToString(serializedLayout as GridStackNodeElement[])}`);

        // validate new layout
        const isNewLayoutValid = isLayoutValid(newWidgetsConfig);
        debugLog(
            `Layout changed to (${isNewLayoutValid ? '' : 'not '}valid):\n\n${layoutToString(newWidgetsConfig)}`
        );

        // update the current widgets layout only if the new layout is valid, otherwise
        // revert back to the previously valid layout by re-syncing with GridStack
        if (isNewLayoutValid) {
            setDashboardConfig({ ...dashboardConfig, widgets: newWidgetsConfig });
        }
    }

    function beginDrag(event: Event, item: GridItemHTMLElement) {
        const node = item.gridstackNode!;
        const widgetType = node.id as DashboardWidgetType;
        
        setWidgetInDrag(widgetType);

        const customEngine = gridStack.current!.engine as CustomGridStackEngine;
        customEngine.beginDragging(event, item);
    }

    function onDrag(event: Event, item: GridItemHTMLElement) {

    }

    function endDrag(event: Event, item: GridItemHTMLElement) {
        setWidgetInDrag(null);
        
        const customEngine = gridStack.current!.engine as CustomGridStackEngine;
        customEngine.endDragging();

        const isLayoutDirty = customEngine.nodes.some((node) => node._dirty);
        if (isLayoutDirty) {
            // nodes is left empty since updateWidgetsConfig ignores it unless added is set to true
            // event is also ignored, so it doesn't matter what gets passed in
            updateWidgetsConfig(event, []);
        }
    }

    function beginResize(event: Event, item: GridItemHTMLElement) {
        const node = item.gridstackNode!;
        const widgetType = node.id as DashboardWidgetType;
        setWidgetInResize(widgetType);
    }

    function endResize(event: Event, item: GridItemHTMLElement) {
        setWidgetInResize(null);

        const isLayoutDirty = gridStack.current!.engine.nodes.some((node) => node._dirty);
        if (isLayoutDirty) {
            updateWidgetsConfig(event, []);
        }
    }

    useLayoutEffect(() => {
        initializeGridStack();
        registerGridStackEventListeners();

        return () => {
            gridStack.current?.destroy(false);
            gridStack.current = null;
        };
    }, []);

    useEffect(() => {
        syncGridStack(widgetsConfig);
    }, [widgetsConfig]);

    debugLog(`Rerendering widgets view with layout:\n\n${layoutToString(widgetsConfig)}`);

    // sync the widgets config upon re-render
    // FIXME: This is NOT ideal even though this gets the job done
    if (!widgetInDrag) {
        syncGridStack(widgetsConfig);
    }

    return (
        <div className="grid-stack h-full!">
            <LayoutGroup>
                {/* Rendering should always be done with the config state and not the local config reference */}
                {Object.entries(widgetsConfig).flatMap(([widgetTypeKey, widgetConfig]) => {
                    if (!widgetConfig) return [];

                    const widgetType = widgetTypeKey as DashboardWidgetType;
                    const { sizeLabel, position } = widgetConfig;
                    const { w, h } = dashboardWidgetDimensions[sizeLabel];

                    return (
                        <MotionGridItemDiv key={widgetTypeKey} id={widgetTypeKey}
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
                                config={widgetConfig}
                                widgetInResize={widgetInResize}
                                /* FIXME: a general/scalable solution is preferred */
                                setSelectedWidget={widgetType === 'Chat' ? undefined : setSelectedWidget}
                            />
                        </MotionGridItemDiv>
                    );
                })}
            </LayoutGroup>
        </div>
    );
}
