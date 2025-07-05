import { AnimatePresence, LayoutGroup, motion, MotionConfig } from 'motion/react';
import { useEffect, useState, type JSX } from 'react';
import { useNavigate, useParams } from 'react-router';
import TripModal from '~/components/modals/TripModal';
import ButtonGroup from '~/components/shared/ButtonGroup';
import MaterialIcon from '~/components/shared/MaterialIcon';
import TextAvatar from '~/components/shared/TextAvatar';
import Budget from '~/components/widgets/Budget';
import Chat from '~/components/widgets/Chat';
import Document from '~/components/widgets/Document';
import Gallery from '~/components/widgets/Gallery';
import Itineraries from '~/components/widgets/Itineraries';
import Map from '~/components/widgets/Map';
import socketManager from '~/lib/socket';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip, selectTripLoadStatus } from '~/store/selectors/appSelectors';
import { joinTripRoom, leaveTripRoom } from '~/store/slices/appSlice';
import { TripLoadStatus } from '~/types/appTypes';
import LoadingAnimation from '~/components/LoadingAnimation';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { useMediaQuery } from 'react-responsive';

export enum DashboardWidgetSize {
	small = 'Small',
	medium = 'Medium',
	large = 'Large',
	huge = 'Huge',
}

enum DashboardWidgetType {
	chat = 'Chat',
	itineraries = 'Itineraries',
	map = 'Map',
	budget = 'Budget',
	document = 'Document',
	gallery = 'Gallery',
}

export default function Dashboard() {
	const dispatch = useAppDispatch();
	const navigate = useNavigate();
	const trip = useAppSelector(selectTrip);
	const tripLoadStatus = useAppSelector(selectTripLoadStatus);
	
	const { tripId } = useParams();
	const userProfile = useAppSelector(selectUserProfile);

	const [visibleWidgets, setVisibleWidgets] = useState<DashboardWidgetType[]>(
		Object.values(DashboardWidgetType)
	);

	useEffect(() => {
		if (socketManager.connected && !trip) {
			dispatch(joinTripRoom({ tripId: tripId! }));
		}
	}, [socketManager.connected]);

	useEffect(() => {
		if (!localStorage.getItem("accessToken")) {
			navigate("/login", { replace: true });
		}

		return () => {
			dispatch(leaveTripRoom());
		}
	}, []);

	return (
		<>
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
				<div className="relative flex flex-col flex-1 min-h-0 overflow-hidden p-2">
					<div className="shrink-0 px-4 pt-2">
						<div className="flex flex-col control-shadow rounded-3xl p-4 gap-2">
							<div className="flex justify-between items-start">
								<span className="font-bold text-xl">{trip.name}</span>
								<div className="flex-row-center space-x-4">
									{trip.members.map((user) => (
										<TextAvatar key={user._id}
											// onClick={() => dispatch(setActiveUserId(user._id))}
											text={`${user.firstName.charAt(0)}${user.lastName.charAt(0)}`}
											color={userProfile?._id === user._id ? 'bg-blue-200' : 'bg-none'}
											// additionalStyle="hover:bg-blue-200 ease-in-out duration-200"
										/>
									))}
								</div>
							</div>
							<div className="flex justify-between min-h-6">
								<ButtonGroup
									titles={{
										Chat: DashboardWidgetType.chat,
										Itineraries: DashboardWidgetType.itineraries,
										Map: DashboardWidgetType.map,
										Budget: DashboardWidgetType.budget,
										Document: DashboardWidgetType.document,
										Gallery: DashboardWidgetType.gallery,
									}}
									selectedItems={visibleWidgets}
									setSelectedItems={setVisibleWidgets}
								/>
								<TripModal />
							</div>
						</div>	
					</div>
					<div className="relative flex-1 min-h-0 overflow-y-auto px-4 py-4">
						<WidgetsView visibleWidgets={visibleWidgets} />	
					</div>
				</div>
			)}
		</>
	);
}

type WidgetsViewProps = {
	visibleWidgets: DashboardWidgetType[];
};

function WidgetsView({ visibleWidgets }: WidgetsViewProps) {
	return (
		<div className="relative grid grid-cols-12 grid-rows-6 gap-5 size-full">
			<MotionConfig transition={{ type: "spring", duration: 0.7 }}>
				<LayoutGroup>
					<WidgetPreviewContainer name="chat"
						show={visibleWidgets.includes(DashboardWidgetType.chat)}
						defaultSize={DashboardWidgetSize.huge} hideSizeOptions>
						<Chat />
					</WidgetPreviewContainer>

					<WidgetPreviewContainer name="itineraries"
						show={visibleWidgets.includes(DashboardWidgetType.itineraries)}
						defaultSize={DashboardWidgetSize.large}>
						<Itineraries />
					</WidgetPreviewContainer>

					<WidgetPreviewContainer name="map"
						show={visibleWidgets.includes(DashboardWidgetType.map)}
						defaultSize={DashboardWidgetSize.small}>
						<Map />
					</WidgetPreviewContainer>

					<WidgetPreviewContainer name="budget"
						show={visibleWidgets.includes(DashboardWidgetType.budget)}
						defaultSize={DashboardWidgetSize.medium}>
						<Budget />
					</WidgetPreviewContainer>

					<WidgetPreviewContainer name="document"
						show={visibleWidgets.includes(DashboardWidgetType.document)}
						defaultSize={DashboardWidgetSize.medium}>
						<Document />
					</WidgetPreviewContainer>

					<WidgetPreviewContainer name="gallery"
						show={visibleWidgets.includes(DashboardWidgetType.gallery)}
						defaultSize={DashboardWidgetSize.medium}>
						<Gallery />
					</WidgetPreviewContainer> 
				</LayoutGroup>
			</MotionConfig>
		</div>
	);
}

type WidgetPreviewContainerProps = {
	name: string;
	defaultSize: DashboardWidgetSize;
	show: boolean;
	hideSizeOptions?: boolean;
	children: JSX.Element;
};

function WidgetPreviewContainer({ name, defaultSize, show, hideSizeOptions, children }: WidgetPreviewContainerProps) {
	// this is kept for Tailwind CSS to resolve dynamic class names
	const sizeClasses = ["col-span-2 col-span-4 col-span-6", "row-span-2 row-span-4 row-span-6"];
	const smallScreen = useMediaQuery({ query: '(max-width: 900px)'});

	const [selectedSize, setSelectedSize] = useState(defaultSize);
	const [sizeOptionsExpanded, setSizeOptionsExpanded] = useState(false);

	const { width, height } = {
		width: selectedSize === DashboardWidgetSize.small ? 2 : smallScreen ? 6 : 4,
		height: selectedSize === DashboardWidgetSize.large ? 4 : selectedSize === DashboardWidgetSize.huge ? 6 : 2,
	};

	function selectSize(newSize: DashboardWidgetSize) {
		setSelectedSize(newSize);
		setSizeOptionsExpanded(false);
	}

	function SizeSelector() {
		return (
			<motion.div className="flex-column gap-1">
				<motion.div className="flex items-center pl-3 pr-1 gap-1 text-white cursor-pointer" layout onClick={() => setSizeOptionsExpanded(!sizeOptionsExpanded)}>
					<span className="font-medium">{selectedSize}</span>
					<MaterialIcon id="keyboard_arrow_down" />
				</motion.div>
				{sizeOptionsExpanded && (
					<motion.div className="flex-column pl-3 pr-1 py-1 justify-evenly text-gray-500 bg-white cursor-pointer" style={{ borderRadius: '12px', zIndex: 0 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
						{Object.values(DashboardWidgetSize).flatMap((size) => {
							if (selectedSize !== size && size !== DashboardWidgetSize.huge) {
								return (
									<div key={size} onClick={() => selectSize(size)}>
										<span className="text-sm">{size}</span>
									</div>
								);
							}
							return [];
						})}
					</motion.div>
				)}
			</motion.div>
		);
	}

	return (
		<AnimatePresence mode="popLayout">
			{show && (
				<motion.div key={name} className={`relative col-span-${width} row-span-${height}`}
					initial={{ opacity: 0, scale: 0 }}
					animate={{ opacity: 1, scale: 1 }}
					exit={{ opacity: 0, scale: 0 }}
					layout
				>
					{!hideSizeOptions && (
						<motion.div className="absolute top-2 right-2 z-50" layout>
							<SizeSelector />
						</motion.div>
					)}
						{children}	
				</motion.div>
			)}
		</AnimatePresence>
	);
}
