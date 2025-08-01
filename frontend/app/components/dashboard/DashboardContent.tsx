import type { GridStack } from "gridstack";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import {useContext, useEffect, useRef, useState} from "react";
import { useAppDispatch } from "~/store/hooks";
import { registerSnackbarItems } from "~/store/slices/snackbarSlice";
import type { Trip } from "~/types/appTypes";
import type { SnackbarItem } from "~/types/snackbarTypes";
import type { UserProfile } from "~/types/userTypes";
import { debugLog } from "~/utils/helpers";
import type { Optional } from "~/utils/types";
import AuditModal from "../dashboard/AuditModal";
import BudgetModal from "../modals/budget/BudgetModal";
import { ChatIconButton } from "../modals/chatbot/ChatIconButton";
import { ChatInterface } from "../modals/chatbot/ChatInterface";
import DocumentModal from "../modals/document/DocumentModal";
import GalleryModal from "../modals/gallery/GalleryModal";
import ItinerariesModal from "../modals/itineraries/ItinerariesModal";
import TripSetupModal from "../modals/itineraries/TripSetup";
import MapModal from "../modals/map/MapModal";
import MaterialIcon from "../shared/MaterialIcon";
import PrimaryTextButton from "../shared/PrimaryTextButton";
import TextAvatar from "../shared/TextAvatar";
import { DashboardConfigContext } from "./contexts/DashboardConfigContext";
import { DashboardContentContext } from "./contexts/DashboardContentContext";
import DashboardModal, { MemoDashboardModal } from "./DashboardModal";
import { layoutToString, type GridStackNodeElement } from "./gridstack/GridStackHelpers";
import { type DashboardWidgetType } from "./shared";
import WidgetsDrawer, { WIDGETS_DRAWER_HEIGHT } from "./WidgetsDrawer";
import WidgetsView from "./WidgetsView";
import ChatBot from "../modals/chatbot/ChatBot";
import {setModalCloseButtonVisible} from "~/store/slices/modalUISlice";

const memoizedWidgetModals: DashboardWidgetType[] = ['Map', 'Document'] as const;

type DashboardContentProps = {
	userProfile: UserProfile;
	trip: Trip;
};

export default function DashboardContent({ userProfile, trip }: DashboardContentProps) {
	const dispatch = useAppDispatch();

	const { dashboardConfig } = useContext(DashboardConfigContext)!;

	useEffect(() => {
		dispatch(setModalCloseButtonVisible(true));
	}, [dispatch]);

	const gridStack = useRef<Optional<GridStack>>(null);

	const [widgetInDrag, setWidgetInDrag] = useState<Optional<DashboardWidgetType>>(null);
	const [widgetInResize, setWidgetInResize] = useState<Optional<DashboardWidgetType>>(null);
	const [isWidgetsDrawerOpen, setIsWidgetsDrawerOpen] = useState(false);

	const [tripDetailsModalOpen, setTripDetailsModalOpen] = useState(false);
	const [selectedWidget, setSelectedWidget] = useState<Optional<DashboardWidgetType>>(null);
	const [chatBotOpen, setChatBotOpen] = useState(false);
	const [auditModalOpen, setAuditModalOpen] = useState(false);

	const dashboardContentContextValue = {
		gridStack,
		widgetInDrag, setWidgetInDrag,
		widgetInResize, setWidgetInResize,
		isWidgetsDrawerOpen, setIsWidgetsDrawerOpen,
		selectedWidget, setSelectedWidget
	};

	return (
		<MotionConfig transition={{ layout: { type: 'spring', duration: 0.7 } }}>
			<DashboardContentContext value={dashboardContentContextValue}>
				<motion.div className="relative flex-column flex-1 px-2 pt-3 min-w-[400px]"
					initial={{ opacity: 0, y: -10 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0, y: -10 }}
					transition={{ delay: 0.3 }}
				>
					<AnimatePresence mode='popLayout'>
						{!isWidgetsDrawerOpen && (
							<motion.div className="shrink-0 px-4 pt-2 z-[300]"
								initial={{ opacity: 0, y: -20 }}
								animate={{ opacity: 1, y: 0, transition: { delay: 0.2 } }}
								exit={{ opacity: 0, y: -20 }}
								layout
							>
								<div className="flex p-4 justify-between control-shadow rounded-3xl">
									<div className="flex-column justify-center gap-1.5 w-full">
										<div className="flex items-center gap-3">
											<div className="w-8 h-8 bg-gradient-to-r from-sage to-emerald-700 rounded-lg flex items-center justify-center">
												<MaterialIcon id="flight" extraStyles="text-white text-sm" />
											</div>
											<div>
												<h1 className="text-xl font-bold text-gray-900">{trip.name}</h1>
												<div className="flex items-center gap-2 text-xs text-gray-500">
													<MaterialIcon id="group" extraStyles="text-xs" />
													<span>{trip.members.length} member{trip.members.length !== 1 ? 's' : ''}</span>
												</div>
											</div>
										</div>
										<span className="w-4/5 paragraph-clamp-2 text-[0.9rem]/[1.25em] text-gray-600">{trip.description}</span>
									</div>
									<div className="flex-column gap-2 justify-between items-end">
										<div className="flex justify-end gap-1">
											{trip.members.map((user) => (
												<div key={user._id} className="relative group">
													<TextAvatar 
														text={`${user.firstName.charAt(0)}${user.lastName.charAt(0)}`}
														color={userProfile._id === user._id ? 'bg-blue-200' : 'bg-none'}
														additionalStyle="scale-85"
													/>
													{/* Tooltip */}
													<div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
														{user.firstName} {user.lastName}
														<div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
													</div>
												</div>
											))}
										</div>
										<div className="flex h-[1.8em] gap-2">
											<button
												onClick={() => setAuditModalOpen(true)}
												className="px-4 py-1.5 bg-gradient-to-r from-sage to-emerald-700 hover:from-sage hover:to-emerald-800 text-white font-medium text-sm rounded-full control-shadow select-none transition-all duration-200 flex items-center gap-2"
											>
												<MaterialIcon id="history" extraStyles="text-sm" />
												History
											</button>
											
											<PrimaryTextButton text='Edit Trip Details'
												onClick={() => setTripDetailsModalOpen(true)}
											/>
										</div>
									</div>
								</div>
							</motion.div>
						)}
					</AnimatePresence>

					<motion.div className="relative size-full overflow-y-scroll hide-scrollbar p-3" layout>
						<WidgetsView />

						{isWidgetsDrawerOpen && (
							<motion.div style={{ height: WIDGETS_DRAWER_HEIGHT }} layout />
						)}
					</motion.div>

				</motion.div>

				<WidgetsDrawer />

				<DropWidgetsToHideArea />

			</DashboardContentContext>

		<div style={{ zIndex: 1000 }} className={` m-4 bottom-0 z-50 transition-all duration-300 right-0 ${chatBotOpen ? 'hidden' : 'fixed '}`}>
			<ChatIconButton onClick={() => setChatBotOpen(true)} />
		</div>

		<ChatBot
			key='ChatBot'
			isOpen={chatBotOpen}
			close={() => setChatBotOpen(false)}
		/>

		<AuditModal
			key='AuditModal'
			isOpen={auditModalOpen}
			onClose={() => {
				setAuditModalOpen(false);
			}}
		/>

			<AnimatePresence>
				{tripDetailsModalOpen && (
					<DashboardModal close={() => setTripDetailsModalOpen(false)} transition>
						<TripSetupModal close={() => setTripDetailsModalOpen(false)} />
					</DashboardModal>
				)}
			</AnimatePresence>

			<AnimatePresence>
				{selectedWidget && !memoizedWidgetModals.includes(selectedWidget) && (
					<DashboardModal layoutId={`${selectedWidget}WidgetModal`}
						close={() => setSelectedWidget(null)}>
						{renderWidgetModal(selectedWidget)}
					</DashboardModal>
				)}
			</AnimatePresence>

			{memoizedWidgetModals.map((widgetType) => (
				<MemoDashboardModal key={`${widgetType}DashboardModal`}
					isOpen={selectedWidget === widgetType}
					layoutId={`${widgetType}WidgetModal`}
					close={() => setSelectedWidget(null)}
				>
					{renderWidgetModal(widgetType)}
				</MemoDashboardModal>
			))}

			{/* Debugging controls that render only in development mode */}
			{import.meta.env.DEV && (
				<div className="fixed bottom-5 left-5 w-fit flex gap-3 h-[2.6em] z-[200]">
					<div className="w-fit">
						<PrimaryTextButton text='Inspect React and GridStack' onClick={() => {
							debugLog(`Layout state in React:\n\n${layoutToString(dashboardConfig.widgets)}`);
							// debugLog(`Layout state in GridStack (serialized):\n\n${layoutToString(gridStack.current!.save(false) as GridStackNodeElement[])}`);
							debugLog(`Layout state in GridStack (DOM):\n\n${layoutToString(gridStack.current!.getGridItems().map((item) => item.gridstackNode!) as GridStackNodeElement[])}`);
							// debugLog(`Layout state in React after sync:\n\n${layoutToString(widgetsConfig)}`);
							// debugLog(`Layout state in GridStack after sync:\n\n${layoutToString(gridStack.current!.save(false) as GridStackNodeElement[])}`);
						}} fullSize />
					</div>

					<div className="w-fit">
						<PrimaryTextButton text="Add message to snackbar"
							onClick={() => {
								const newItem: SnackbarItem = {
									id: '', type : 'warning',
									title: 'Warning!',
									message: 'This is warning, you can safely ignore it!',
									closeReason: 'timeout',
									timeout: 3
								};
								dispatch(registerSnackbarItems([newItem]));
							}}
							fullSize
						/>
					</div>
				</div>
			)}
		</MotionConfig>
	);
}

function DropWidgetsToHideArea() {
	const { widgetInDrag } = useContext(DashboardContentContext)!;

	return (
		<div className={`fixed inset-x-5 bottom-5 grid-stack-trash flex-row-center py-3
			rounded-2xl panel-shadow bg-red-300 hover:bg-red-400 transition-all
			${widgetInDrag ? 'opacity-100 scale-100 z-[190]' : 'opacity-0 scale-[98%] -z-10'}`}
		>
			<div className="flex gap-2 items-center font-medium text-white text-md">
				<MaterialIcon id='visibility_off' extraStyles="text-xl" />
				Drop the widget here to hide it
			</div>
		</div>
	);
}

function renderWidgetModal(widgetType: DashboardWidgetType) {
	switch (widgetType) {
		case 'Budget':
			return <BudgetModal />;
		case 'Document':
			return <DocumentModal />;
		case 'Gallery':
			return <GalleryModal />;
		case 'Itineraries':
			return <ItinerariesModal />;
		case 'Map':
			return <MapModal />;
		default:
			return <></>;
	}
}