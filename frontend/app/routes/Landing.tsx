import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { createTrip, deleteTrip, fetchTrips } from '~/api/trips';
import type { Trip } from '~/types/appTypes';
import { AddTripModal } from '../components/AddTrip';
import { clearTrip, joinRoomAndReturnTripViaSocket, setLoadStatus } from '~/store/slices/appSlice';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { socketManager } from '~/lib/socket';
import { selectActiveUser } from '~/store/selectors/appSelectors';
import { initItineraryDays } from '~/store/slices/itinerariesSlice';
import { createItineraryDays } from '~/api/itinerary';

export default function Landing() {
	const navigate = useNavigate();
	const [trips, setTrips] = useState<Trip[]>([]);
	const [deleteMode, setDeleteMode] = useState(false);
	const [selectedTripIds, setSelectedTripIds] = useState<Set<string>>(new Set());
	const [showModal, setShowModal] = useState(false);
	const dispatch = useAppDispatch();
	const userId = useAppSelector(selectActiveUser);

	const [newTrip, setNewTrip] = useState({
		name: '',
		startDate: '',
		endDate: '',
		description: '',
	});

	useEffect(() => {
		dispatch(clearTrip());
		fetchTrips()
			.then((data) => setTrips(data))
			.catch((err) => console.error('Failed to load trips:', err));
	}, []);

	const handleTripSelect = (tripId: string) => {
		if (deleteMode) {
			setSelectedTripIds((prev) => {
				const newSet = new Set(prev);
				newSet.has(tripId) ? newSet.delete(tripId) : newSet.add(tripId);
				return newSet;
			});
		} else {
			dispatch(clearTrip());
			dispatch(joinRoomAndReturnTripViaSocket({ tripId, userId }));
			navigate(`/dashboard/${tripId}`);
		}
	};

	const confirmDeleteTrips = async () => {
		try {
			await Promise.all([...selectedTripIds].map((tripId) => deleteTrip(tripId)));
			setTrips((prev) => prev.filter((trip) => !selectedTripIds.has(trip._id)));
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

	const handleAddTripSubmit = async () => {
		try {
			const createdTrip = await createTrip(newTrip);
			await createItineraryDays(createdTrip);
			setTrips((prev) => [...prev, createdTrip]);
			setNewTrip({ name: '', startDate: '', endDate: '', description: '' });
			setShowModal(false);
		} catch (err) {
			console.error('Failed to create trip:', err);
			alert('There was an error creating the trip. Please try again.');
		}
	};

	return (
		<div className="flex flex-col items-center justify-start min-h-screen p-8 bg-gray-100">
			{/* Header */}
			<div className="flex justify-between items-center w-full max-w-6xl mb-10">
				<h1 className="text-4xl font-bold">Your Trips</h1>
				<div className="flex gap-3">
					{!deleteMode && (
						<button onClick={() => setShowModal(true)} className="px-4 py-2 rounded-2xl bg-green-100 text-green-800 shadow-md hover:bg-green-200 hover:shadow-lg transition duration-200">
							Add Trip
						</button>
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

			{/* Trip Cards */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl">
				{trips.map((trip) => {
					const isSelected = selectedTripIds.has(trip._id);
					return (
						<div
							key={trip._id}
							onClick={() => handleTripSelect(trip._id)}
							className={`cursor-pointer group p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition-all border-4 ${deleteMode && isSelected ? 'border-red-500' : deleteMode ? 'border-gray-300' : 'border-transparent'}`}
						>
							<h2 className="text-2xl font-semibold mb-1">{trip.name}</h2>
							<p className="text-gray-600 text-sm mb-2">
								{trip.startDate} – {trip.endDate}
							</p>
							<p className="text-gray-700">{trip.description}</p>
							{deleteMode && <p className="text-sm mt-2 text-red-500 font-semibold">{isSelected ? 'Selected for deletion' : 'Click to select'}</p>}
						</div>
					);
				})}
			</div>

			{/* Add Trip Modal */}
			{showModal && <AddTripModal onClose={() => setShowModal(false)} onSubmit={handleAddTripSubmit} newTrip={newTrip} setNewTrip={setNewTrip} />}
		</div>
	);
}
