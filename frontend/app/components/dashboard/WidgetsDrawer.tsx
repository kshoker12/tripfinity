import { GridStack, type DDUIData } from "gridstack";
import { animate } from "motion";
import { AnimatePresence, motion, MotionConfig, useMotionValue, type Transition } from "motion/react";
import { useContext, useEffect, type MouseEvent, type RefObject } from "react";
import MaterialIcon from "~/components/shared/MaterialIcon";
import type { Optional } from "~/utils/types";
import { DashboardConfigContext } from "./contexts/DashboardConfigContext";
import { DashboardContentContext } from "./contexts/DashboardContentContext";
import { compareLayout, type GridStackNodeElement } from "./gridstack/GridStackHelpers";
import { dashboardWidgetDimensions, makeDefaultDashboardConfig, makeDefaultDashboardWidgetConfigs, supportedWidgetSizes, type DashboardWidgetSize, type DashboardWidgetType } from "./shared";
import WidgetContainer from "./WidgetContainer";

export const WIDGETS_DRAWER_HEIGHT = '60vh';
const WIDGETS_DRAWER_ENTRY_HEIGHT = '40vh';
const WIDGETS_DRAWER_DODGE_HEIGHT = '15vh';

type WidgetsDrawerProps = {};

export default function WidgetsDrawer(props: WidgetsDrawerProps) {
	const { dashboardConfig, setDashboardConfig } = useContext(DashboardConfigContext)!;
	const widgetsConfig = dashboardConfig.widgets;
	const {
		gridStack,
		widgetInDrag, widgetInResize,
		isWidgetsDrawerOpen, setIsWidgetsDrawerOpen
	} = useContext(DashboardContentContext)!;

	const drawerHeight = useMotionValue(WIDGETS_DRAWER_HEIGHT);

	useEffect(() => {
		if (!isWidgetsDrawerOpen && widgetInDrag) return;
		// the drag-n-drop should be set up every time widgets drawer opens
		const transition: Transition = {
			type: 'spring',
			duration: 0.7
		};
		setupWidgetsDragIn(
			() => animate(drawerHeight, WIDGETS_DRAWER_DODGE_HEIGHT, transition),
			() => { },
			() => animate(drawerHeight, WIDGETS_DRAWER_HEIGHT, transition),
		);
	}, [isWidgetsDrawerOpen, widgetInDrag]);

	function handleClickToAdd(
		event: MouseEvent<HTMLDivElement>,
		{ widgetType, sizeLabel, ...newWidgetNode }: {
			widgetType: DashboardWidgetType,
			sizeLabel: DashboardWidgetSize,
		} & Omit<GridStackNodeElement, 'id'>
	) {
		// prevent the widget modal from opening
		event.stopPropagation();

		// get the next available position to place the widget without actually adding the wiget
		const canFindNewPosition = gridStack.current!.engine.findEmptyPosition(newWidgetNode);
		// dispatch state change to update widgets config to include the new widget
		const { x, y } = newWidgetNode;
		if (canFindNewPosition && x !== undefined && y !== undefined) {
			setDashboardConfig({
				...dashboardConfig, widgets: {
					...dashboardConfig.widgets,
					[widgetType]: { sizeLabel, position: { x, y } }
				}
			});
			setIsWidgetsDrawerOpen(false);
		}
	}

	const hasHiddenWidgets = Object.values(widgetsConfig).some((widgetConfig) => !widgetConfig);
	const hasModifiedWidgetsLayout = compareLayout(widgetsConfig, makeDefaultDashboardWidgetConfigs());
	const shouldShowDrawer = hasHiddenWidgets && isWidgetsDrawerOpen && !widgetInDrag && !widgetInResize;
	const shouldShowDrawerButtons = !isWidgetsDrawerOpen && !widgetInDrag && !widgetInResize;

	return (<>
		<AnimatePresence mode='popLayout'>
			{shouldShowDrawer && (
				<motion.div id='dashboard-widgets-drawer'
					className="fixed bottom-0 self-center
						flex-column w-fit min-w-[50vw] z-50 px-5 pt-5
						bg-white rounded-t-4xl panel-shadow select-none"
					style={{ height: drawerHeight }}
					initial={{ opacity: 0, height: WIDGETS_DRAWER_ENTRY_HEIGHT }}
					animate={{ opacity: 1, height: WIDGETS_DRAWER_HEIGHT }}
					exit={{ opacity: 0, y: '10vh' }} /* somehow reverting the height to entry height doesn't work */
					transition={{ type: 'spring', duration: 0.7 }}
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
														[&_.grid-stack-item,&_.grid-stack-item-content]:h-full"
												>
													<motion.div style={{
														width: `calc(${w} * 12vw)`,
														height: `calc(${h} * 12vw)`,
													}}
														initial={{ opacity: 0, y: 20 }}
														animate={{ opacity: 1, y: 0 }}
														whileHover={{ scale: 1.05 }}
														whileTap={{ scale: 0.95 }}
														onClick={(event) => handleClickToAdd(event, {
															widgetType, sizeLabel, w, h
														})}
													>
														<div className="grid-stack-item relative group"
															gs-id={widgetTypeKey} gs-w={w} gs-h={h}
														>
															<WidgetContainer type={widgetType}
																config={{ sizeLabel, position: null }}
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
		<MotionConfig transition={{ type: 'spring', duration: 0.7 }}>
			<AnimatePresence mode='popLayout'>
				{shouldShowDrawerButtons && (
					<motion.div className="fixed bottom-5 self-center w-fit flex-row-center gap-5"
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: 20 }}
					>
						<AnimatePresence mode='popLayout' initial={false}>
							{hasHiddenWidgets && (
								<motion.div className="flex-row-center size-12 bg-white
												rounded-full panel-shadow cursor-pointer text-2xl"
									onClick={() => setIsWidgetsDrawerOpen(true)}
									initial={{ opacity: 0, scale: 0 }}
									animate={{ opacity: 1, scale: 1 }}
									exit={{ opacity: 0, scale: 0 }}
									whileHover={{ scale: 1.1 }}
									whileTap={{ scale: 0.9 }}
									layout
								>
									<MaterialIcon id='add' />
								</motion.div>
							)}
						</AnimatePresence>
						<AnimatePresence mode='popLayout' initial={false}>
							{!hasModifiedWidgetsLayout && (
								<motion.div className="flex-row-center size-12 bg-white text-2xl
																rounded-full panel-shadow cursor-pointer"
									onClick={() => setDashboardConfig(makeDefaultDashboardConfig())}
									initial={{ opacity: 0, scale: 0 }}
									animate={{ opacity: 1, scale: 1 }}
									exit={{ opacity: 0, scale: 0 }}
									whileHover={{ scale: 1.1 }}
									whileTap={{ scale: 0.9 }}
									layout
								>
									<MaterialIcon id='replay' />
								</motion.div>
							)}
						</AnimatePresence>
					</motion.div>
				)}
			</AnimatePresence>
		</MotionConfig>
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
