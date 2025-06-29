// src/components/Dashboard.tsx
import React, { useEffect, useState } from 'react';
import Budget from '~/components/widgets/Budget';
import Chat from '~/components/widgets/Chat';
import Document from '~/components/widgets/Document';
import Gallery from '~/components/widgets/Gallery';
import Itineraries from '~/components/widgets/Itineraries';
import Map from '~/components/widgets/Map';
import DashboardModal from '~/components/DashboardModal';
import { io, Socket } from 'socket.io-client';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectUsers, selectActiveUser, selectTrip } from '~/store/selectors/appSelectors';
import { createUser, createUserViaSocket, fetchUsers, setActiveUser, setTrip, userAdded } from '~/store/slices/appSlice';
import TextAvatar from '~/components/TextAvatar';
import TripModal from '~/components/modals/TripModal';

export default function Dashboard() {
	const dispatch = useAppDispatch();
	const users = useAppSelector(selectUsers);
	const activeUser = useAppSelector(selectActiveUser);
	const trip = useAppSelector(selectTrip);

	const [showChat, setShowChat] = useState(true);
	const [showItineraries, setShowItineraries] = useState(true);
	const [showMap, setShowMap] = useState(true);
	const [showBudget, setShowBudget] = useState(true);
	const [showDocument, setShowDocument] = useState(true);
	const [showGallery, setShowGallery] = useState(true);

	useEffect(() => {
		dispatch(setTrip({ id: '1', name: 'Tokyo, Japan', startDate: '2025-06-25', endDate: '2025-06-29', description: '' }));
	}, []);

	useEffect(() => {
		if (!trip?.id) return;
		dispatch(fetchUsers());
	}, [dispatch, trip?.id]);

	const addRandomUser = () => {
		console.log('testing');
		if (!trip?.id) return;
		console.log('adding');
		const n = Math.floor(Math.random() * 1e6);
		dispatch(createUserViaSocket({
			username: 'randuser7',
			firstName: 'Rand',
			lastName: 'User',
			email: 'rand7@example.com',
			password: 'TripFinity',
			trips: [],
			friends: []
		  }));
	};
	console.log(users);

	return (
		<div className="flex-col-center gap-5 p-5 h-full">
			<div className="w-full control-shadow rounded-3xl p-4">
				<div className="flex justify-between items-start">
					<span className="font-bold text-xl">{trip ? `${trip.name} Trip` : '2025 Summer Trip'}</span>
					<div className="flex-row-center space-x-4">
						{users.map((user) => (
							<TextAvatar
								key={user._id}
								text={`${user.firstName.charAt(0)}${user.lastName.charAt(0)}`}
								color={activeUser === user._id ? 'bg-blue-200' : 'bg-none'}
								additionalStyle="hover:bg-blue-200 ease-in-out duration-200"
								onClick={() => dispatch(setActiveUser(user._id))}
							/>
						))}
						<button onClick={addRandomUser}>Add User Test</button>
					</div>
				</div>
				<div className="flex flex-row justify-between mt-2 items-end">
					<div className="flex flex-row justify-start items-center space-x-2">
						{[
							{ name: 'Chat', show: showChat, toggle: () => setShowChat(!showChat) },
							{ name: 'Itineraries', show: showItineraries, toggle: () => setShowItineraries(!showItineraries) },
							{ name: 'Map', show: showMap, toggle: () => setShowMap(!showMap) },
							{ name: 'Budget', show: showBudget, toggle: () => setShowBudget(!showBudget) },
							{ name: 'Document', show: showDocument, toggle: () => setShowDocument(!showDocument) },
							{ name: 'Gallery', show: showGallery, toggle: () => setShowGallery(!showGallery) },
						].map(({ name, show, toggle }) => (
							<button key={name} onClick={toggle} className={`${show ? 'bg-[#0070bb] text-gray-100' : 'text-gray-600 bg-none'} flex-row-center border px-4 py-1 rounded-full text-center`}>
								{name}
							</button>
						))}
					</div>
					<TripModal />
				</div>
			</div>

			<div className="grid grid-cols-12 grid-rows-12 gap-4 size-full max-h-[80vh] pb-4">
				{showChat && (
					<div className="col-span-3 row-span-12">
						<Chat />
					</div>
				)}
				{showItineraries && (
					<div className="col-start-4 col-span-5 row-span-6">
						<Itineraries />
					</div>
				)}
				{showMap && (
					<div className="col-start-9 col-span-4 row-span-4">
						<Map />
					</div>
				)}
				{showBudget && (
					<div className="col-start-4 col-span-5 row-start-7 row-span-6">
						<Budget />
					</div>
				)}
				{showDocument && (
					<div className="col-start-9 col-span-4 row-start-5 row-span-4">
						<Document />
					</div>
				)}
				{showGallery && (
					<div className="col-start-9 col-span-4 row-start-9 row-span-4">
						<Gallery />
					</div>
				)}
			</div>
		</div>
	);
}

