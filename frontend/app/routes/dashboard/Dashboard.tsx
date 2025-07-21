import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import TextAvatar from '~/components/shared/TextAvatar';
import socketManager from '~/lib/socket';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip, selectTripLoadStatus } from '~/store/selectors/appSelectors';
import { joinTripRoom, leaveTripRoom } from '~/store/slices/appSlice';
import { TripLoadStatus, type Trip } from '~/types/appTypes';
import LoadingAnimation from '~/components/LoadingAnimation';
import { selectAuthStatus, selectUserProfile } from '~/store/selectors/userSelector';
import type { Optional } from '~/utils/types';
import { AuthStatus, type UserProfile } from '~/types/userTypes';
import DashboardModal from '~/components/DashboardModal';
import BudgetModal from '~/components/modals/budget/BudgetModal';
import MapModal from '~/components/modals/map/MapModal';
import { APIProvider } from '@vis.gl/react-google-maps';
import ItinerariesModal from '~/components/modals/itineraries/ItinerariesModal';
import GalleryModal from '~/components/modals/GalleryModal';
import DocumentModal from '~/components/modals/document/DocumentModal';
import { DashboardContext } from './DashboardContext';
import { dashboardWidgetTypes, makeDefaultDashboardConfig, type DashboardConfig, type DashboardWidgetInfo, type DashboardWidgetType } from './shared';
import PrimaryTextButton from '~/components/shared/PrimaryTextButton';
import TripSetupModal from '~/components/modals/itineraries/TripSetup';
import WidgetsView from './WidgetsView';
import { GridStack } from 'gridstack';
import { AnimatePresence, motion } from 'motion/react';
import { ChatIconButton } from '~/components/modals/chatbot/ChatIconButton';
import ChatBot from '~/components/modals/chatbot/ChatBot';
import WidgetsDrawer from './WidgetsDrawer';
import MaterialIcon from '~/components/shared/MaterialIcon';
import { debugLog } from '~/utils/helpers';
import { layoutToString, type GridStackNodeElement } from './GridStackHelpers';

export type DashboardWidgetProps = {
	config: DashboardWidgetInfo;
};

export default function Dashboard() {
	const dispatch = useAppDispatch();
	const navigate = useNavigate();

	const userProfile = useAppSelector(selectUserProfile);
	const trip = useAppSelector(selectTrip);
	const tripLoadStatus = useAppSelector(selectTripLoadStatus);
	const { name: userAuthStatus } = useAppSelector(selectAuthStatus);
	const { tripId } = useParams();

	const gridStack = useRef<Optional<GridStack>>(null);

	const [isDraggingWidget, setIsDraggingWidget] = useState(false);
	const [isWidgetsDrawerOpen, setIsWidgetsDrawerOpen] = useState(false);
	const [selectedWidget, setSelectedWidget] = useState<Optional<DashboardWidgetType>>(null);

	const [config, setConfig] = useState<DashboardConfig>(makeDefaultDashboardConfig());

	useEffect(() => {
		initialization: {
			if (userAuthStatus === AuthStatus.unauthenticated) {
				navigate("/login", { replace: true });
				break initialization;
			}

			const configString = localStorage.getItem(`dashboard-${tripId}`);
			if (!configString) break initialization;
			try {
				const config = JSON.parse(configString);
				setConfig(config);
			} catch (error) {
				console.error("Failed to restore dashboard config:", error);
			}
		}
		return () => {
			dispatch(leaveTripRoom());
		}
	}, [userAuthStatus]);

	useEffect(() => {
		if (socketManager.connected && !trip) {
			dispatch(joinTripRoom({ tripId: tripId! }));
		}
	}, [socketManager.connected]);

	const updateDashboardConfig = useCallback((newDashboardConfig: DashboardConfig) => {
		setConfig(newDashboardConfig);
		if (!tripId) return;
		try {
			const configString = JSON.stringify(newDashboardConfig);
			localStorage.setItem(`dashboard-${tripId}`, configString);
		} catch (error) {
			console.error("Failed to persist dashboard config:", error);
		}
	}, []);

	return (
		<>
			{/* TODO: extract body of the following conditionals to separate React components */}
			<AnimatePresence mode='popLayout'>
				{(tripLoadStatus.name === TripLoadStatus.loading || userProfile === null) && (
					<motion.div className="flex justify-center items-center size-full"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
					>
						<LoadingAnimation />
					</motion.div>
				)}
			</AnimatePresence>
			{tripLoadStatus.name === TripLoadStatus.error && (
				<div className="flex flex-col items-center justify-center h-full">
					<span className="text-red-500">
						Error loading dashboard. Please try again later. {tripLoadStatus.errorMessage}
					</span>
				</div>
			)}
			<AnimatePresence mode='popLayout'>
				{(tripLoadStatus.name === TripLoadStatus.initialized) && trip && userProfile && (
					<APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
						<DashboardContext.Provider value={{
							config, setConfig: updateDashboardConfig,
							gridStack,
							isDraggingWidget, setIsDraggingWidget,
							isWidgetsDrawerOpen: isWidgetsDrawerOpen,
							setIsWidgetsDrawerOpen: setIsWidgetsDrawerOpen,
							selectedWidget, setSelectedWidget
						}}>
							<DashboardContent userProfile={userProfile} trip={trip} />
						</DashboardContext.Provider>
					</APIProvider>
				)}
			</AnimatePresence>
		</>
	);
}

type DashboardContentProps = {
	userProfile: UserProfile;
	trip: Trip;
};

function DashboardContent({ userProfile, trip }: DashboardContentProps) {
	const {
		config, gridStack,
		isWidgetsDrawerOpen,
		selectedWidget, setSelectedWidget
	} = useContext(DashboardContext)!;

	const [tripDetailsModalOpen, setTripDetailsModalOpen] = useState(false);
	const [chatBotOpen, setChatBotOpen] = useState(false);

	return (<>
		<motion.div className="relative flex-column flex-1 px-2 pt-3 min-w-[400px]"
			initial={{ opacity: 0, y: -10 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: -10 }}
			transition={{ delay: 0.3 }}
		>
			<AnimatePresence mode='popLayout'>
				{!isWidgetsDrawerOpen && (
					<motion.div className="shrink-0 px-4 pt-2"
						initial={{ opacity: 0, y: -20 }}
						animate={{ opacity: 1, y: 0, transition: { delay: 0.2 } }}
						exit={{ opacity: 0, y: -20 }}
						layout
					>
						<div className="flex p-4 justify-between control-shadow rounded-3xl">
							<div className="flex-column justify-center gap-1.5">
								<span className="font-bold text-xl">{trip.name}</span>
								<span className="w-4/5 paragraph-clamp-2 text-[0.9rem]/[1.25em] text-gray-600">{trip.description}</span>
							</div>
							<div className="flex-column gap-2 justify-between items-end">
								<div className="flex justify-end gap-1">
									{trip.members.map((user) => (
										<TextAvatar key={user._id}
											text={`${user.firstName.charAt(0)}${user.lastName.charAt(0)}`}
											color={userProfile._id === user._id ? 'bg-blue-200' : 'bg-none'}
											additionalStyle="scale-85"
										/>
									))}
								</div>
								<div className="flex h-[1.8em]">
									<PrimaryTextButton text='Edit Trip Details'
										onClick={() => setTripDetailsModalOpen(true)}
									/>
								</div>
							</div>
						</div>
					</motion.div>
				)}
			</AnimatePresence>

			<motion.div className="relative size-full mb-5 px-4 pt-4 overflow-y-auto" layout>
				<WidgetsView />
			</motion.div>

		</motion.div>

		<WidgetsDrawer />
		<DropToHideWidgetArea />

		<div className="fixed bottom-0 right-0 m-4 z-50">
			<ChatIconButton onClick={() => setChatBotOpen(true)} />
		</div>

		<div className="absolute z-[100]">
			{dashboardWidgetTypes.map((widgetType) => (
				<DashboardModal key={widgetType}
					isOpen={widgetType === selectedWidget}
					close={() => setSelectedWidget(null)}
				>
					{renderWidgetModal(widgetType)}
				</DashboardModal>
			))}
			<ChatBot
				key='ChatBot'
				isOpen={chatBotOpen}
				close={() => setChatBotOpen(false)}
			/>
			<DashboardModal isOpen={tripDetailsModalOpen}
				close={() => setTripDetailsModalOpen(false)}>
				<TripSetupModal close={() => setTripDetailsModalOpen(false)} />
			</DashboardModal>
		</div>

		{import.meta.env.DEV && (
			<motion.div className="fixed bottom-5 left-5 self-start h-[2.6em]" layout='position'>
				<PrimaryTextButton text='Inspect React and GridStack' onClick={() => {
					debugLog(`Layout state in React:\n\n${layoutToString(config.widgets)}`);
					// debugLog(`Layout state in GridStack (serialized):\n\n${layoutToString(gridStack.current!.save(false) as GridStackNodeElement[])}`);
					debugLog(`Layout state in GridStack (DOM):\n\n${layoutToString(gridStack.current!.getGridItems().map((item) => item.gridstackNode!) as GridStackNodeElement[])}`);
					// debugLog(`Layout state in React after sync:\n\n${layoutToString(widgetsConfig)}`);
					// debugLog(`Layout state in GridStack after sync:\n\n${layoutToString(gridStack.current!.save(false) as GridStackNodeElement[])}`);
				}} fullSize />
			</motion.div>
		)}
	</>);
}

function DropToHideWidgetArea() {
	const { isDraggingWidget } = useContext(DashboardContext)!;

	return (
		<div className={`fixed inset-x-5 bottom-5 grid-stack-trash flex-row-center py-3
			rounded-2xl panel-shadow bg-red-300 hover:bg-red-400 transition-all
			${isDraggingWidget ? 'opacity-100 scale-100 z-50' : 'opacity-0 scale-[98%] -z-10'}`}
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