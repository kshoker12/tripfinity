import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { createTrip, deleteTrips } from '~/api/trips';
import type { TemplateTrip } from '~/types/appTypes';
import { AddTripModal } from '../components/AddTrip';
import { clearTrip, joinTripRoom } from '~/store/slices/appSlice';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { createItineraryDays } from '~/api/itinerary';
import { selectAuthStatus, selectUserProfile } from '~/store/selectors/userSelector';
import { fetchUserProfile } from '~/store/slices/userSlice';
import {AuthStatus, type UserProfile} from '~/types/userTypes';
import type { Optional } from '~/utils/types';
import SegmentedControl from '~/components/shared/SegmentedControl';
import { TripRecommendation } from '~/components/TripRecommendation';

function getTemplateTrip(currentUser: Optional<UserProfile>): TemplateTrip {
	return {
		name: '',
		startDate: '',
		endDate: '',
		description: '',
		members: currentUser ? [currentUser] : [],
		photo: null
	};
}

enum TabType {
	Previous = 'previous',
	Active = 'active',
	Upcoming = 'upcoming',
	All = 'all',
}

export default function Landing() {
	const navigate = useNavigate();
	const [deleteMode, setDeleteMode] = useState(false);
	const [selectedTripIds, setSelectedTripIds] = useState<Set<string>>(new Set());
	const [showModal, setShowModal] = useState(false);
	const [showRecommendationModal, setShowRecommendationModal] = useState(false);
	const [isCreatingTrip, setIsCreatingTrip] = useState(false);
	const dispatch = useAppDispatch();
	const userProfile = useAppSelector(selectUserProfile);
	const { name: authStatus, errorMessage: authErrorMessage } = useAppSelector(selectAuthStatus);
	const [selectedButton, setSelectedButton] = useState(TabType.Active);

	const [newTrip, setNewTrip] = useState<TemplateTrip>(getTemplateTrip(userProfile));


	const trips = userProfile?.trips ?? [];
	const parseLocalDate = (dateStr: string) =>
	new Date(`${dateStr}T00:00:00`);

	const today = new Date();
	today.setHours(0, 0, 0, 0);

	const activeTrips = trips.filter(trip => {
		const start = parseLocalDate(trip.startDate);
		const end = parseLocalDate(trip.endDate);
		return start <= today && end >= today;
	});

	const upcomingTrips = trips.filter(trip => {
		const start = parseLocalDate(trip.startDate);
		return start > today;
	});

	const previousTrips = trips.filter(trip => {
		const end = parseLocalDate(trip.endDate);
		return end < today;
	});

	useEffect(() => {
		dispatch(clearTrip());
		if (authStatus === AuthStatus.unauthenticated) {
			navigate("/login", { replace: true });
		}
	}, [authStatus]);

	useEffect(() => {
		if (authErrorMessage) {
			navigate("/login", { replace: true });
		}
	}, [authErrorMessage]);

	const handleTripSelect = (tripId: string) => {
		if (deleteMode) {
			setSelectedTripIds((prev) => {
				const newSet = new Set(prev);
				newSet.has(tripId) ? newSet.delete(tripId) : newSet.add(tripId);
				return newSet;
			});
		} else {
			if (userProfile) {
				dispatch(clearTrip());
				dispatch(joinTripRoom({ tripId }));
				navigate(`/dashboard/${tripId}`);
			}
		}
	};

	function openAddTripModal() {
		setNewTrip(getTemplateTrip(userProfile));
		setShowModal(true);
	}

	function openAddTripModalWithData(tripData: TemplateTrip) {
		setNewTrip(tripData);
		setShowModal(true);
	}

	function openRecommendationModal() {
		setShowRecommendationModal(true);
	}

	const handleAddTripSubmit = async () => {
		// Prevent multiple submissions
		if (isCreatingTrip) return;
		
		setIsCreatingTrip(true);
		try {
			const createdTrip = await createTrip(newTrip);
			await createItineraryDays(createdTrip);
			// re-fetch user profile with the new trip included
			await dispatch(fetchUserProfile());
			// reset template trip
			setNewTrip(getTemplateTrip(userProfile));
			setShowModal(false);
		} catch (err) {
			console.error('Failed to create trip:', err);
			alert('There was an error creating the trip. Please try again.');
		} finally {
			setIsCreatingTrip(false);
		}
	};

	const confirmDeleteTrips = async () => {
		try {
			// FIXME: delete trip should be an atomic operation, i.e. all or nothing
			// this can fail after successful deletions
			// instead of using separate delete requests, use one that specifies all trips to be deleted and
			// let the server handle the deletion via database transaction (which is reversible on error)
			await deleteTrips([...selectedTripIds]);
			dispatch(fetchUserProfile());
			setSelectedTripIds(new Set());
			setDeleteMode(false);
		} catch (err) {
			console.error('Failed to delete trips:', err);
			alert('There was an error deleting one or more trips. Please try again.');
		}
	};

	const cancelDeleteMode = () => {
		setDeleteMode(false);
		setSelectedTripIds(new Set());
	};

	return (
		<div className="flex flex-col h-screen bg-gray-100 overflow-hidden">
			{/* Fixed Header */}
			<div className="flex-shrink-0 p-8 pb-0">
				<div className="flex justify-between items-center w-full max-w-6xl mx-auto mb-5">
					<h1 className="text-4xl font-bold">Your Trips</h1>
					<div className="flex gap-3">
						{!deleteMode && (
							<>
								<button onClick={openRecommendationModal} disabled={!userProfile}
									className="px-4 py-2 rounded-2xl bg-blue-100 text-blue-800 shadow-md hover:bg-blue-200 hover:shadow-lg transition duration-200">
									Trip Recommendation
								</button>
								<button onClick={openAddTripModal} disabled={!userProfile}
									className="px-4 py-2 rounded-2xl bg-green-100 text-green-800 shadow-md hover:bg-green-200 hover:shadow-lg transition duration-200">
									Add Trip
								</button>
							</>
						)}
						{deleteMode ? (
							<>
								<button
									onClick={confirmDeleteTrips}
									disabled={selectedTripIds.size === 0}
									className={`px-4 py-2 rounded-2xl shadow-md transition duration-200 ${selectedTripIds.size === 0 ? 'bg-red-100 text-red-400 cursor-not-allowed' : 'bg-red-200 text-red-800 hover:bg-red-300 hover:shadow-lg'}`}
								>
									Confirm Delete
								</button>
								<button onClick={cancelDeleteMode} className="px-4 py-2 rounded-2xl bg-gray-200 text-gray-800 shadow-md hover:bg-gray-300 hover:shadow-lg transition duration-200">
									Cancel
								</button>
							</>
						) : (
							<button onClick={() => setDeleteMode(true)} className="px-4 py-2 rounded-2xl bg-red-100 text-red-800 shadow-md hover:bg-red-200 hover:shadow-lg transition duration-200">
								Remove Trip
							</button>
						)}
					</div>
				</div>

				<div className="w-2/5 max-w-[500px] min-w-[300px] h-15 flex items-center justify-center mx-auto pb-7">
					<SegmentedControl
						titles={{
							Active: TabType.Active,
							Upcoming: TabType.Upcoming,
							Previous: TabType.Previous,
							All: TabType.All,
						}}
						selectedItem={selectedButton}
						setSelectedItem={setSelectedButton}
					/>
				</div>
			</div>

			{/* Scrollable Trip Cards Container */}
			<div className="flex-1 overflow-y-auto overflow-x-hidden px-8 pb-8">
				<div className="flex justify-center">
					{selectedButton === TabType.All &&
						<div className="w-full max-w-6xl">
							{(userProfile?.trips ?? []).length === 0 ? (
								<div className="flex items-center justify-center h-64">
									<p className="text-gray-500 text-lg">No trips. Click "Add Trip" to create a trip.</p>
								</div>
							) : (
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
									{(userProfile?.trips ?? []).map((trip) => {
										const isSelected = selectedTripIds.has(trip._id);
										return (
											<div
												key={trip._id}
												onClick={() => handleTripSelect(trip._id)}
												className={`cursor-pointer group p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition-all border-4 h-48 flex flex-col ${deleteMode && isSelected ? 'border-red-500' : deleteMode ? 'border-gray-300' : 'border-transparent'}`}
											>
												<h2 className="text-2xl font-semibold mb-1 truncate break-words">{trip.name}</h2>
												<p className="text-gray-600 text-sm mb-2">
													{trip.startDate} – {trip.endDate}
												</p>
												<p className="text-gray-700 flex-1 overflow-hidden line-clamp-3 break-words">{trip.description}</p>
												{deleteMode && <p className="text-sm mt-2 text-red-500 font-semibold">{isSelected ? 'Selected for deletion' : 'Click to select'}</p>}
											</div>
										);
									})}
								</div>
							)}
						</div>}

					{selectedButton === TabType.Active &&
						<div className="w-full max-w-6xl">
							{activeTrips.length === 0 ? (
								<div className="flex items-center justify-center h-64">
									<p className="text-gray-500 text-lg">No active trips.</p>
								</div>
							) : (
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
									{activeTrips.map((trip) => {
										const isSelected = selectedTripIds.has(trip._id);
										return (
											<div
												key={trip._id}
												onClick={() => handleTripSelect(trip._id)}
												className={`cursor-pointer group p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition-all border-4 h-48 flex flex-col ${deleteMode && isSelected ? 'border-red-500' : deleteMode ? 'border-gray-300' : 'border-transparent'}`}
											>
												<h2 className="text-2xl font-semibold mb-1 truncate break-words">{trip.name}</h2>
												<p className="text-gray-600 text-sm mb-2">
													{trip.startDate} – {trip.endDate}
												</p>
												<p className="text-gray-700 flex-1 overflow-hidden line-clamp-3 break-words">{trip.description}</p>
												{deleteMode && <p className="text-sm mt-2 text-red-500 font-semibold">{isSelected ? 'Selected for deletion' : 'Click to select'}</p>}
											</div>
										);
									})}
								</div>
							)}
						</div>}

					{selectedButton === TabType.Upcoming &&
						<div className="w-full max-w-6xl">
							{upcomingTrips.length === 0 ? (
								<div className="flex items-center justify-center h-64">
									<p className="text-gray-500 text-lg">No upcoming trips.</p>
								</div>
							) : (
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
									{upcomingTrips.map((trip) => {
										const isSelected = selectedTripIds.has(trip._id);
										return (
											<div
												key={trip._id}
												onClick={() => handleTripSelect(trip._id)}
												className={`cursor-pointer group p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition-all border-4 h-48 flex flex-col ${deleteMode && isSelected ? 'border-red-500' : deleteMode ? 'border-gray-300' : 'border-transparent'}`}
											>
												<h2 className="text-2xl font-semibold mb-1 truncate break-words">{trip.name}</h2>
												<p className="text-gray-600 text-sm mb-2">
													{trip.startDate} – {trip.endDate}
												</p>
												<p className="text-gray-700 flex-1 overflow-hidden line-clamp-3 break-words">{trip.description}</p>
												{deleteMode && <p className="text-sm mt-2 text-red-500 font-semibold">{isSelected ? 'Selected for deletion' : 'Click to select'}</p>}
											</div>
										);
									})}
								</div>
							)}
						</div>}

					{selectedButton === TabType.Previous &&
						<div className="w-full max-w-6xl">
							{previousTrips.length === 0 ? (
								<div className="flex items-center justify-center h-64">
									<p className="text-gray-500 text-lg">No previous trips.</p>
								</div>
							) : (
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
									{previousTrips.map((trip) => {
										const isSelected = selectedTripIds.has(trip._id);
										return (
											<div
												key={trip._id}
												onClick={() => handleTripSelect(trip._id)}
												className={`cursor-pointer group p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition-all border-4 h-48 flex flex-col ${deleteMode && isSelected ? 'border-red-500' : deleteMode ? 'border-gray-300' : 'border-transparent'}`}
											>
												<h2 className="text-2xl font-semibold mb-1 truncate break-words">{trip.name}</h2>
												<p className="text-gray-600 text-sm mb-2">
													{trip.startDate} – {trip.endDate}
												</p>
												<p className="text-gray-700 flex-1 overflow-hidden line-clamp-3 break-words">{trip.description}</p>
												{deleteMode && <p className="text-sm mt-2 text-red-500 font-semibold">{isSelected ? 'Selected for deletion' : 'Click to select'}</p>}
											</div>
										);
									})}
								</div>
							)}
						</div>}
				</div>
			</div>

			{/* Add Trip Modal */}
			{showModal && (
				<AddTripModal onClose={() => setShowModal(false)}
					onSubmit={handleAddTripSubmit}
					newTrip={newTrip} setNewTrip={setNewTrip}
					isSubmitting={isCreatingTrip}
				/>
			)}

			{/* Trip Recommendation Modal */}
			{showRecommendationModal && (
				<TripRecommendation 
					setShowRecommendationModal={setShowRecommendationModal} 
					onOpenAddTripModal={openAddTripModalWithData}
					userTrips={userProfile?.trips ?? []}
				/>
			)}
		</div>
	);
}
