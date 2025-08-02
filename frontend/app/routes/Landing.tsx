import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { createTrip, deleteTrips } from '~/api/trips';
import type { TemplateTrip } from '~/types/appTypes';
import { AddTripModal } from '../components/AddTrip';
import { clearTrip, joinTripRoom } from '~/store/slices/appSlice';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { createItineraryDays } from '~/api/itinerary';
import { selectAuthStatus, selectUserProfile, selectIsLoadingProfile } from '~/store/selectors/userSelector';
import { fetchUserProfile } from '~/store/slices/userSlice';
import {AuthStatus, type UserProfile} from '~/types/userTypes';
import type { Optional } from '~/utils/types';
import SegmentedControl from '~/components/shared/SegmentedControl';
import { TripRecommendation } from '~/components/TripRecommendation';
import { PlusIcon, TrashIcon, XIcon, SparklesIcon, MapIcon, CalendarIcon, UsersIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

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
	const isLoadingProfile = useAppSelector(selectIsLoadingProfile);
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

	const getTripStatusColor = (trip: any) => {
		const start = parseLocalDate(trip.startDate);
		const end = parseLocalDate(trip.endDate);
		
		if (start <= today && end >= today) {
			return 'bg-green-100 text-green-700 border-green-200';
		} else if (start > today) {
			return 'bg-blue-100 text-blue-700 border-blue-200';
		} else {
			return 'bg-gray-100 text-gray-600 border-gray-200';
		}
	};

	const getTripStatusText = (trip: any) => {
		const start = parseLocalDate(trip.startDate);
		const end = parseLocalDate(trip.endDate);
		
		if (start <= today && end >= today) {
			return 'Active';
		} else if (start > today) {
			return 'Upcoming';
		} else {
			return 'Completed';
		}
	};

	const formatDate = (dateStr: string) => {
		// Use the same approach as parseLocalDate to avoid timezone issues
		const date = new Date(`${dateStr}T00:00:00`);
		return date.toLocaleDateString('en-US', { 
			month: 'short', 
			day: 'numeric',
			year: 'numeric'
		});
	};

	return (
		<div className="flex-grow flex-1 bg-gradient-to-br from-gray-50 to-gray-100">
			{/* Modern Header */}
			<div className="  ">
				<div className="max-w-7xl mx-auto px-6 py-8">
					<div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
						<div className="flex-1">
							<h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
								Your Trips
							</h1>
							<p className="text-gray-600 text-lg">
								Plan, organize, and track your adventures
							</p>
						</div>
						
						<div className="flex flex-wrap gap-3">
							<AnimatePresence mode="popLayout">
								{!deleteMode && (
									<motion.div
										key="action-buttons"
										className="flex gap-3"
										initial={{ opacity: 0, y: -10 }}
										animate={{ opacity: 1, y: 0 }}
										exit={{ opacity: 0, y: -10 }}
										transition={{ duration: 0.2 }}
									>
										<button 
											onClick={openAddTripModal} 
											disabled={!userProfile}
											className="flex items-center gap-2 px-4 py-2.5 bg-sage text-white rounded-xl shadow-sm hover:shadow-md hover:bg-emerald-700 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
										>
											<PlusIcon size={18} />
											<span>Create Trip</span>
										</button>
										<button 
											onClick={openRecommendationModal} 
											disabled={!userProfile}
											className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
										>
											<SparklesIcon size={18} />
											<span>Get Recommendations</span>
										</button>
										
									</motion.div>
								)}
								
								{deleteMode && (
									<motion.div
										key="delete-buttons"
										className="flex gap-3"
										initial={{ opacity: 0, y: -10 }}
										animate={{ opacity: 1, y: 0 }}
										exit={{ opacity: 0, y: -10 }}
										transition={{ duration: 0.2 }}
									>
										<button
											onClick={confirmDeleteTrips}
											disabled={selectedTripIds.size === 0}
											className={`flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-sm transition-all duration-200 font-medium ${
												selectedTripIds.size === 0 
													? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
													: 'bg-red-500 text-white hover:bg-red-600 hover:shadow-md'
											}`}
										>
											<TrashIcon size={18} />
											<span>Delete Selected ({selectedTripIds.size})</span>
										</button>
										<button 
											onClick={cancelDeleteMode} 
											className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl shadow-sm hover:bg-gray-200 hover:shadow-md transition-all duration-200 font-medium"
										>
											<XIcon size={18} />
											<span>Cancel</span>
										</button>
									</motion.div>
								)}
							</AnimatePresence>
							
							{!deleteMode && (
								<button 
									onClick={() => setDeleteMode(true)} 
									className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-800 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 font-medium border border-red-200"
								>
									<TrashIcon size={18} />
									<span>Delete Trips</span>
								</button>
							)}
						</div>
					</div>
				</div>
			</div>

			{/* Tab Navigation */}
			<div className="max-w-7xl mx-auto px-6 py-6">
				<div className="max-w-md mx-auto">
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

			{/* Trip Cards Container */}
			<div className="max-w-7xl mx-auto px-6 pb-12">
				<AnimatePresence mode="wait">
					{selectedButton === TabType.All && (
						<motion.div
							key="all-trips"
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -20 }}
							transition={{ duration: 0.3 }}
						>
							{isLoadingProfile ? (
								<div className="text-center py-16">
									<div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
										<div className="w-8 h-8 border-4 border-sage border-t-transparent rounded-full animate-spin"></div>
									</div>
									<h3 className="text-xl font-semibold text-gray-900 mb-2">Loading trips...</h3>
									<p className="text-gray-600">Please wait while we fetch your trips</p>
								</div>
							) : (userProfile?.trips ?? []).length === 0 ? (
								<div className="text-center py-16">
									<div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
										<MapIcon size={32} className="text-gray-400" />
									</div>
									<h3 className="text-xl font-semibold text-gray-900 mb-2">No trips yet</h3>
									<p className="text-gray-600 mb-6">Start planning your next adventure by creating a trip</p>
									<button 
										onClick={openAddTripModal}
										className="inline-flex items-center gap-2 px-6 py-3 bg-sage text-white rounded-xl shadow-sm hover:shadow-md hover:bg-emerald-700 transition-all duration-200 font-medium"
									>
										<PlusIcon size={18} />
										Create Your First Trip
									</button>
								</div>
							) : (
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
									{(userProfile?.trips ?? []).map((trip, index) => {
										const isSelected = selectedTripIds.has(trip._id);
										return (
											<motion.div
												key={trip._id}
												initial={{ opacity: 0, y: 20 }}
												animate={{ opacity: 1, y: 0 }}
												transition={{ duration: 0.3, delay: index * 0.1 }}
												onClick={() => handleTripSelect(trip._id)}
												className={`group cursor-pointer bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 border-2 overflow-hidden ${
													deleteMode && isSelected 
														? 'border-red-500 shadow-red-100' 
														: deleteMode 
															? 'border-gray-200 hover:border-gray-300' 
															: 'border-transparent hover:border-sage/20'
												}`}
											>
												{/* Trip Header */}
												<div className="p-6 pb-4">
													<div className="flex items-start justify-between mb-3">
														<h3 className="text-xl font-bold text-gray-900 truncate flex-1 mr-3">
															{trip.name}
														</h3>
														<span className={`px-2 py-1 text-xs font-medium rounded-full border ${getTripStatusColor(trip)}`}>
															{getTripStatusText(trip)}
														</span>
													</div>
													
													<div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
														<div className="flex items-center gap-1">
															<CalendarIcon size={14} />
															<span>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
														</div>
														<div className="flex items-center gap-1">
															<UsersIcon size={14} />
															<span>{trip.members?.length || 1} member{trip.members?.length !== 1 ? 's' : ''}</span>
														</div>
													</div>
													
													{trip.description && (
														<p className="text-gray-700 text-sm leading-relaxed line-clamp-2">
															{trip.description}
														</p>
													)}
												</div>
												
												{/* Action Footer */}
												<div className="px-6 pb-4">
													{deleteMode ? (
														<div className={`text-sm font-medium ${
															isSelected ? 'text-red-600' : 'text-gray-500'
														}`}>
															{isSelected ? '✓ Selected for deletion' : 'Click to select'}
														</div>
													) : (
														<div className="text-sm text-sage font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200">
															Click to open →
														</div>
													)}
												</div>
											</motion.div>
										);
									})}
								</div>
							)}
						</motion.div>
					)}

					{selectedButton === TabType.Active && (
						<motion.div
							key="active-trips"
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -20 }}
							transition={{ duration: 0.3 }}
						>
							{isLoadingProfile ? (
								<div className="text-center py-16">
									<div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
										<div className="w-8 h-8 border-4 border-sage border-t-transparent rounded-full animate-spin"></div>
									</div>
									<h3 className="text-xl font-semibold text-gray-900 mb-2">Loading trips...</h3>
									<p className="text-gray-600">Please wait while we fetch your trips</p>
								</div>
							) : activeTrips.length === 0 ? (
								<div className="text-center py-16">
									<div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
										<MapIcon size={32} className="text-green-600" />
									</div>
									<h3 className="text-xl font-semibold text-gray-900 mb-2">No active trips</h3>
									<p className="text-gray-600">You don't have any trips happening right now</p>
								</div>
							) : (
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
									{activeTrips.map((trip, index) => {
										const isSelected = selectedTripIds.has(trip._id);
										return (
											<motion.div
												key={trip._id}
												initial={{ opacity: 0, y: 20 }}
												animate={{ opacity: 1, y: 0 }}
												transition={{ duration: 0.3, delay: index * 0.1 }}
												onClick={() => handleTripSelect(trip._id)}
												className={`group cursor-pointer bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 border-2 overflow-hidden ${
													deleteMode && isSelected 
														? 'border-red-500 shadow-red-100' 
														: deleteMode 
															? 'border-gray-200 hover:border-gray-300' 
															: 'border-transparent hover:border-sage/20'
												}`}
											>
												<div className="p-6 pb-4">
													<div className="flex items-start justify-between mb-3">
														<h3 className="text-xl font-bold text-gray-900 truncate flex-1 mr-3">
															{trip.name}
														</h3>
														<span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700 border border-green-200">
															Active
														</span>
													</div>
													
													<div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
														<div className="flex items-center gap-1">
															<CalendarIcon size={14} />
															<span>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
														</div>
														<div className="flex items-center gap-1">
															<UsersIcon size={14} />
															<span>{trip.members?.length || 1} member{trip.members?.length !== 1 ? 's' : ''}</span>
														</div>
													</div>
													
													{trip.description && (
														<p className="text-gray-700 text-sm leading-relaxed line-clamp-2">
															{trip.description}
														</p>
													)}
												</div>
												
												<div className="px-6 pb-4">
													{deleteMode ? (
														<div className={`text-sm font-medium ${
															isSelected ? 'text-red-600' : 'text-gray-500'
														}`}>
															{isSelected ? '✓ Selected for deletion' : 'Click to select'}
														</div>
													) : (
														<div className="text-sm text-sage font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200">
															Click to open →
														</div>
													)}
												</div>
											</motion.div>
										);
									})}
								</div>
							)}
						</motion.div>
					)}

					{selectedButton === TabType.Upcoming && (
						<motion.div
							key="upcoming-trips"
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -20 }}
							transition={{ duration: 0.3 }}
						>
							{isLoadingProfile ? (
								<div className="text-center py-16">
									<div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
										<div className="w-8 h-8 border-4 border-sage border-t-transparent rounded-full animate-spin"></div>
									</div>
									<h3 className="text-xl font-semibold text-gray-900 mb-2">Loading trips...</h3>
									<p className="text-gray-600">Please wait while we fetch your trips</p>
								</div>
							) : upcomingTrips.length === 0 ? (
								<div className="text-center py-16">
									<div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
										<CalendarIcon size={32} className="text-blue-600" />
									</div>
									<h3 className="text-xl font-semibold text-gray-900 mb-2">No upcoming trips</h3>
									<p className="text-gray-600">Start planning your next adventure</p>
								</div>
							) : (
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
									{upcomingTrips.map((trip, index) => {
										const isSelected = selectedTripIds.has(trip._id);
										return (
											<motion.div
												key={trip._id}
												initial={{ opacity: 0, y: 20 }}
												animate={{ opacity: 1, y: 0 }}
												transition={{ duration: 0.3, delay: index * 0.1 }}
												onClick={() => handleTripSelect(trip._id)}
												className={`group cursor-pointer bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 border-2 overflow-hidden ${
													deleteMode && isSelected 
														? 'border-red-500 shadow-red-100' 
														: deleteMode 
															? 'border-gray-200 hover:border-gray-300' 
															: 'border-transparent hover:border-sage/20'
												}`}
											>
												<div className="p-6 pb-4">
													<div className="flex items-start justify-between mb-3">
														<h3 className="text-xl font-bold text-gray-900 truncate flex-1 mr-3">
															{trip.name}
														</h3>
														<span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 border border-blue-200">
															Upcoming
														</span>
													</div>
													
													<div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
														<div className="flex items-center gap-1">
															<CalendarIcon size={14} />
															<span>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
														</div>
														<div className="flex items-center gap-1">
															<UsersIcon size={14} />
															<span>{trip.members?.length || 1} member{trip.members?.length !== 1 ? 's' : ''}</span>
														</div>
													</div>
													
													{trip.description && (
														<p className="text-gray-700 text-sm leading-relaxed line-clamp-2">
															{trip.description}
														</p>
													)}
												</div>
												
												<div className="px-6 pb-4">
													{deleteMode ? (
														<div className={`text-sm font-medium ${
															isSelected ? 'text-red-600' : 'text-gray-500'
														}`}>
															{isSelected ? '✓ Selected for deletion' : 'Click to select'}
														</div>
													) : (
														<div className="text-sm text-sage font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200">
															Click to open →
														</div>
													)}
												</div>
											</motion.div>
										);
									})}
								</div>
							)}
						</motion.div>
					)}

					{selectedButton === TabType.Previous && (
						<motion.div
							key="previous-trips"
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -20 }}
							transition={{ duration: 0.3 }}
						>
							{isLoadingProfile ? (
								<div className="text-center py-16">
									<div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
										<div className="w-8 h-8 border-4 border-sage border-t-transparent rounded-full animate-spin"></div>
									</div>
									<h3 className="text-xl font-semibold text-gray-900 mb-2">Loading trips...</h3>
									<p className="text-gray-600">Please wait while we fetch your trips</p>
								</div>
							) : previousTrips.length === 0 ? (
								<div className="text-center py-16">
									<div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
										<MapIcon size={32} className="text-gray-400" />
									</div>
									<h3 className="text-xl font-semibold text-gray-900 mb-2">No previous trips</h3>
									<p className="text-gray-600">Your travel history will appear here</p>
								</div>
							) : (
								<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
									{previousTrips.map((trip, index) => {
										const isSelected = selectedTripIds.has(trip._id);
										return (
											<motion.div
												key={trip._id}
												initial={{ opacity: 0, y: 20 }}
												animate={{ opacity: 1, y: 0 }}
												transition={{ duration: 0.3, delay: index * 0.1 }}
												onClick={() => handleTripSelect(trip._id)}
												className={`group cursor-pointer bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 border-2 overflow-hidden ${
													deleteMode && isSelected 
														? 'border-red-500 shadow-red-100' 
														: deleteMode 
															? 'border-gray-200 hover:border-gray-300' 
															: 'border-transparent hover:border-sage/20'
												}`}
											>
												<div className="p-6 pb-4">
													<div className="flex items-start justify-between mb-3">
														<h3 className="text-xl font-bold text-gray-900 truncate flex-1 mr-3">
															{trip.name}
														</h3>
														<span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-600 border border-gray-200">
															Completed
														</span>
													</div>
													
													<div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
														<div className="flex items-center gap-1">
															<CalendarIcon size={14} />
															<span>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
														</div>
														<div className="flex items-center gap-1">
															<UsersIcon size={14} />
															<span>{trip.members?.length || 1} member{trip.members?.length !== 1 ? 's' : ''}</span>
														</div>
													</div>
													
													{trip.description && (
														<p className="text-gray-700 text-sm leading-relaxed line-clamp-2">
															{trip.description}
														</p>
													)}
												</div>
												
												<div className="px-6 pb-4">
													{deleteMode ? (
														<div className={`text-sm font-medium ${
															isSelected ? 'text-red-600' : 'text-gray-500'
														}`}>
															{isSelected ? '✓ Selected for deletion' : 'Click to select'}
														</div>
													) : (
														<div className="text-sm text-sage font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200">
															Click to open →
														</div>
													)}
												</div>
											</motion.div>
										);
									})}
								</div>
							)}
						</motion.div>
					)}
				</AnimatePresence>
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
