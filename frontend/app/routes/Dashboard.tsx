import { useState, useEffect, type JSX } from 'react';
import Budget from '~/components/widgets/Budget';
import Chat from '~/components/widgets/Chat';
import Document from '~/components/widgets/Document';
import Gallery from '~/components/widgets/Gallery';
import Itineraries from '~/components/widgets/Itineraries';
import Map from '~/components/widgets/Map';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectTrip, selectUsers } from '~/store/selectors/appSelectors';
import { createUser, createUserViaSocket, fetchTripMembersViaSocket, fetchUsers, setActiveUser, setLoadStatus, setTrip, userAdded } from '~/store/slices/appSlice';
import TextAvatar from '~/components/shared/TextAvatar';
import TripModal from '~/components/modals/TripModal';
import { AnimatePresence, LayoutGroup, motion, MotionConfig } from 'motion/react';
import ButtonGroup from '~/components/shared/ButtonGroup';
import { useParams } from 'react-router';
import { socketManager } from '~/lib/socket';
import LoadingAnimation from '~/components/LoadingAnimation';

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
	const users = useAppSelector(selectUsers);
	const activeUser = useAppSelector(selectActiveUser);
	const loadStatus = useAppSelector((state) => state.app.loadStatus);

	const [visibleWidgets, setVisibleWidgets] = useState<DashboardWidgetType[]>(Object.values(DashboardWidgetType));
	const trip = useAppSelector(selectTrip);

	const addRandomUser = () => {
		console.log('testing');
		if (!trip?._id) return;
		console.log('adding');
		const n = Math.floor(Math.random() * 1e6);
		dispatch(
			createUserViaSocket({
				username: 'randuser7',
				firstName: 'Rand',
				lastName: 'User',
				email: 'rand7@example.com',
				password: 'TripFinity',
				trips: [],
				friends: [],
			})
		);
	};

	const { tripId } = useParams();

	useEffect(() => {
		if (!tripId) return;
		// if (trip?._id === '') dispatch(setTrip({ _id: tripId, name: '', startDate: '', endDate: '', description: '', members: [] }));
		// dispatch(fetchTripViaSocket(tripId));
		// TODO: dipatch - set the loading status to "loaded"
		// dispatch(setLoadStatus('idle'));
	}, [dispatch, tripId]);

	//TODO: conditionally render if not loading
	console.log(users);
	return (
		<div className="">
			{loadStatus == 'loaded' && (
				<div className="relative flex-col-center gap-5 p-5 h-full">
					<div className="flex-column gap-2 w-full control-shadow rounded-3xl p-4">
						<div className="flex justify-between items-start">
							<span className="font-bold text-xl">{`${trip !== null ? trip.name : '2025 Summer Trip'}`}</span>
							<div className="flex-row-center space-x-4">
								{users.map((user) => (
									<TextAvatar
										key={user._id}
										onClick={() => dispatch(setActiveUser(user._id))}
										text={`${user.firstName.charAt(0)}${user.lastName.charAt(0)}`}
										color={activeUser === user._id ? 'bg-blue-200' : 'bg-none'}
										additionalStyle="hover:bg-blue-200 ease-in-out duration-200"
									/>
								))}
								<button onClick={addRandomUser}>Add User Test</button>
							</div>
						</div>
						<div className="flex justify-between min-h-10">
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
					<div className="relative grid grid-cols-12 grid-rows-6 gap-5 size-full pb-4 ">
						<MotionConfig transition={{ type: 'spring', duration: 0.7 }}>
							<LayoutGroup>
								<WidgetPreview name="chat" show={visibleWidgets.includes(DashboardWidgetType.chat)} defaultSize={DashboardWidgetSize.huge} hideSizeOptions>
									<Chat />
								</WidgetPreview>

								<WidgetPreview name="itineraries" show={visibleWidgets.includes(DashboardWidgetType.itineraries)} defaultSize={DashboardWidgetSize.large}>
									<Itineraries />
								</WidgetPreview>

								<WidgetPreview name="map" show={visibleWidgets.includes(DashboardWidgetType.map)} defaultSize={DashboardWidgetSize.small}>
									<Map />
								</WidgetPreview>

								<WidgetPreview name="budget" show={visibleWidgets.includes(DashboardWidgetType.budget)} defaultSize={DashboardWidgetSize.medium}>
									<Budget />
								</WidgetPreview>

								<WidgetPreview name="document" show={visibleWidgets.includes(DashboardWidgetType.document)} defaultSize={DashboardWidgetSize.medium}>
									<Document />
								</WidgetPreview>

								<WidgetPreview name="gallery" show={visibleWidgets.includes(DashboardWidgetType.gallery)} defaultSize={DashboardWidgetSize.medium}>
									<Gallery />
								</WidgetPreview>
							</LayoutGroup>
						</MotionConfig>
					</div>
				</div>
			)}
			{loadStatus === 'loading' && 
				<div className='flex items-center justify-center h-screen w-full -translate-y-30'>
					<LoadingAnimation/>
				</div>
			}
			{loadStatus === 'error' &&
				<div className="flex flex-col items-center justify-center h-full">
					<span className="text-red-500">Error loading dashboard. Please try again later.</span>
				</div>
			}
		</div>
	);
}

type WidgetPreviewProps = {
	name: string;
	defaultSize: DashboardWidgetSize;
	show: boolean;
	hideSizeOptions?: boolean;
	children: JSX.Element;
};

function WidgetPreview({ name, defaultSize, show, hideSizeOptions, children }: WidgetPreviewProps) {
	const sizeClasses = ['col-span-2 col-span-4 col-span-6', 'row-span-2 row-span-4 row-span-6'];

	const [selectedSize, setSelectedSize] = useState(defaultSize);
	const [sizeOptionsExpanded, setSizeOptionsExpanded] = useState(false);

	const { width, height } = {
		width: selectedSize === DashboardWidgetSize.small ? 2 : 4,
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
					<span className="material-icons">keyboard_arrow_down</span>
				</motion.div>
				{sizeOptionsExpanded && (
					<motion.div className="flex-column pl-3 pr-1 py-1 justify-evenly text-gray-500 bg-white cursor-pointer" style={{ borderRadius: '12px', zIndex: 0 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
						{Object.values(DashboardWidgetSize).flatMap((size) => {
							if (selectedSize !== size) {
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
				<motion.div key={name} className={`relative col-span-${width} row-span-${height}`} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }} layout>
					{!hideSizeOptions && (
						<motion.div className="absolute top-2 right-2 z-100" layout>
							<SizeSelector />
						</motion.div>
					)}
					{children}
				</motion.div>
			)}
		</AnimatePresence>
	);
}
