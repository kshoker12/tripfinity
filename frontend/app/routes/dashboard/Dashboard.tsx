import { useContext, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import TextAvatar from '~/components/shared/TextAvatar';
import socketManager from '~/lib/socket';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip, selectTripLoadStatus } from '~/store/selectors/appSelectors';
import { joinTripRoom, leaveTripRoom } from '~/store/slices/appSlice';
import { TripLoadStatus, type Trip } from '~/types/appTypes';
import LoadingAnimation from '~/components/LoadingAnimation';
import { selectUserProfile } from '~/store/selectors/userSelector';
import type { Optional } from '~/utils/types';
import type { UserProfile } from '~/types/userTypes';
import DashboardModal from '~/components/DashboardModal';
import BudgetModal from '~/components/modals/budget/BudgetModal';
import MapModal from '~/components/modals/map/MapModal';
import { APIProvider } from '@vis.gl/react-google-maps';
import { GOOGLE_MAPS_API_KEY } from '~/components/modals/map/shared';
import ItinerariesModal from '~/components/modals/ItinerariesModal';
import GalleryModal from '~/components/modals/GalleryModal';
import DocumentModal from '~/components/modals/document/DocumentModal';
import ChatModal from '~/components/modals/ChatModal';
import { DashboardContext } from './DashboardContext';
import { dashboardWidgetTypes, makeDefaultDashboardConfig, type DashboardWidgetsConfig, type DashboardWidgetType } from './shared';
import PrimaryTextButton from '~/components/shared/PrimaryTextButton';
import TripSetupModal from '~/components/modals/itineraries/TripSetup';
import WidgetsView from './WidgetsView';
import { GridStack } from 'gridstack';
import { layoutToString } from './CustomGridStackEngine';
import { ChatIconButton } from '~/components/modals/chatbot/ChatIconButton';
import ChatBot from '~/components/modals/chatbot/ChatBot';

export type DashboardWidgetProps = {
	config: NonNullable<DashboardWidgetsConfig[DashboardWidgetType]>;
};

export default function Dashboard() {
	const dispatch = useAppDispatch();
	const navigate = useNavigate();

	const userProfile = useAppSelector(selectUserProfile);
	const trip = useAppSelector(selectTrip);
	const tripLoadStatus = useAppSelector(selectTripLoadStatus);
	const { tripId } = useParams();

	const gridStack = useRef<Optional<GridStack>>(null);

	const [selectedWidget, setSelectedWidget] = useState<Optional<DashboardWidgetType>>(null);

	const [config, setConfig] = useState(makeDefaultDashboardConfig());

	useEffect(() => {
		if (!localStorage.getItem("accessToken")) {
			navigate("/login", { replace: true });
		}

		return () => {
			dispatch(leaveTripRoom());
		}
	}, []);

	useEffect(() => {
		if (socketManager.connected && !trip) {
			dispatch(joinTripRoom({ tripId: tripId! }));
		}
	}, [socketManager.connected]);

	return (
		<>
			{/* TODO: extract body of the following conditionals to separate React components */}
			{(tripLoadStatus.name === TripLoadStatus.loading || userProfile === null) && (
				<div className="flex justify-center items-center size-full">
					<LoadingAnimation />
				</div>
			)}
			{tripLoadStatus.name === TripLoadStatus.error && (
				<div className="flex flex-col items-center justify-center h-full">
					<span className="text-red-500">Error loading dashboard. Please try again later. {tripLoadStatus.errorMessage}</span>
				</div>
			)}
			{(tripLoadStatus.name === TripLoadStatus.initialized) && trip && userProfile && (
				<DashboardContext.Provider value={{
					config, setConfig,
					gridStack,
					selectedWidget, setSelectedWidget
				}}>
					<DashboardContent userProfile={userProfile} trip={trip} />
				</DashboardContext.Provider>
			)}
		</>
	);
}

type DashboardContentProps = {
	userProfile: UserProfile;
	trip: Trip;
};

function DashboardContent({ userProfile, trip }: DashboardContentProps) {
	const {
		gridStack,
		selectedWidget, setSelectedWidget
	} = useContext(DashboardContext)!;

	const [tripDetailsModalOpen, setTripDetailsModalOpen] = useState(false);
	const [ chatBotOpen, setChatBotOpen ] = useState<boolean>(false);

	function renderModal(widgetType: DashboardWidgetType) {
		switch (widgetType) {
			case 'Budget':
				return <BudgetModal />;
			case 'Chat':
				return <ChatModal />;
			case 'Document':
				return <DocumentModal />;
			case 'Gallery':
				return <GalleryModal />;
			case 'Itineraries':
				return <ItinerariesModal />;
			case 'Map':
				return (
					<APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
						<MapModal />
					</APIProvider>
				);
		}
	}

	return (
		<div className="relative flex flex-col flex-1 min-h-0 overflow-hidden p-2">
			<div className="shrink-0 px-4 pt-2">
				<div className="flex flex-col control-shadow rounded-3xl p-4 gap-2">
					<div className="flex justify-between items-start">
						<span className="font-bold text-xl">{trip.name}</span>
						<div className="flex-row-center space-x-4">
							{trip.members.map((user) => (
								<TextAvatar key={user._id}
									text={`${user.firstName.charAt(0)}${user.lastName.charAt(0)}`}
									color={userProfile._id === user._id ? 'bg-blue-200' : 'bg-none'}
								/>
							))}
						</div>
					</div>
					<div className="flex justify-between">
						{/* Testing buttons */}
						<div className="flex gap-2">
							<PrimaryTextButton text="Inspect grid stack"
								onClick={() => console.log(layoutToString(gridStack!.current!.getGridItems().map((item) => item.gridstackNode!)))} />
						</div>
						{/* <ButtonGroup
							titles={{
								Budget: 'Budget',
								Chat: 'Chat',
								Document: 'Document',
								Gallery: 'Gallery',
								Itineraries: 'Itineraries',
								Map: 'Map',
							}}
							selectedItems={visibleWidgets}
							setSelectedItems={setVisibleWidgets}
							allowEmptySelection
						/> */}
						<PrimaryTextButton text='Edit Trip Details'
							onClick={() => setTripDetailsModalOpen(true)}
						/>
					</div>
				</div>
			</div>
			<div className="relative flex-1 px-4 py-4 overflow-y-auto">
				<WidgetsView />
			</div>
			<div className="absolute bottom-0 right-0 m-4 z-50">
				<ChatIconButton onClick={()=>setChatBotOpen(true)}/>
			</div>
			<div className="absolute">
				{dashboardWidgetTypes.map((widgetType) => (
					<DashboardModal key={widgetType}
						isOpen={widgetType === selectedWidget}
						close={() => setSelectedWidget(null)}
					>
						{renderModal(widgetType)}
					</DashboardModal>
				))}
				<ChatBot
					key={'ChatBot'}
					isOpen={chatBotOpen}
					close={() => setChatBotOpen(false)}
				/>
				<DashboardModal isOpen={tripDetailsModalOpen}
					close={() => setTripDetailsModalOpen(false)}>
					<TripSetupModal close={() => setTripDetailsModalOpen(false)} />
				</DashboardModal>
			</div>
		</div>
	);
}
