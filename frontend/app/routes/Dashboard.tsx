import React, { useEffect, useState } from 'react';
import Budget from '~/components/widgets/Budget';
import Chat from '~/components/widgets/Chat';
import Document from '~/components/widgets/Document';
import Gallery from '~/components/widgets/Gallery';
import Itineraries from '~/components/widgets/Itineraries';
import Map from '~/components/widgets/Map';
import DashboardModal from '~/components/DashboardModal';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectTrip, selectUsers } from '~/store/selectors/appSelectors';
import { setActiveUser } from '~/store/slices/appSlice';
import TextAvatar from '~/components/TextAvatar';
import TripModal from '~/components/modals/TripModal';

export default function Dashboard() {
	const users = useAppSelector(selectUsers);
	const activeUser = useAppSelector(selectActiveUser);
	const dispatch = useAppDispatch();
	const [showChat, setShowChat] = useState(true);
	const [showItineraries, setShowItineraries] = useState(true);
	const [showMap, setShowMap] = useState(true);
	const [showBudget, setShowBudget] = useState(true);
	const [showDocument, setShowDocument] = useState(true);
	const [showGallery, setShowGallery] = useState(true);
	const trip = useAppSelector(selectTrip);

	return (
		<div className="flex-col-center gap-5 p-5 h-full">
			<div className="w-full control-shadow rounded-3xl p-4">
				<div className="flex justify-between items-start">
					<span className="font-bold text-xl">{`${trip !== null ? trip.name + ' Trip' : '2025 Summer Trip'}`}</span>
					<div className="flex-row-center space-x-4">
						{users.map((user) => (
                            <TextAvatar text={`${user.firstname.charAt(0)}${user.lastname.charAt(0)}`}
                                        key={user.id}
                                        color={activeUser === user.id ? 'bg-blue-200' : 'bg-none'}
                                        additionalStyle="hover:bg-blue-200 ease-in-out duration-200"
                            />
						))}
					</div>
				</div>
				<div className="flex flex-row justify-between mt-2 items-end">
					<div className="flex flex-row justify-start items-center space-x-2">
						{[
							{ widget: 'Chat', show: showChat, setShow: setShowChat },
							{ widget: 'Itineraries', show: showItineraries, setShow: setShowItineraries },
							{ widget: 'Map', show: showMap, setShow: setShowMap },
							{ widget: 'Budget', show: showBudget, setShow: setShowBudget },
							{ widget: 'Document', show: showDocument, setShow: setShowDocument },
							{ widget: 'Gallery', show: showGallery, setShow: setShowGallery },
						].map(({ widget, show, setShow }) => (
							<button onClick={() => setShow(!show)} className={`${show ? 'bg-[#0070bb] text-gray-100' : 'text-gray-600 bg-none'} flex-row-center border px-4 py-1  rounded-full text-center`} key={widget}>
								<span>{widget}</span>
							</button>
						))}
					</div>
					<TripModal />
				</div>
			</div>
			<div className="grid grid-cols-12 grid-rows-12 gap-4 size-full max-h-[80vh] pb-4">
				{showChat && (
					<div className="col-span-3 row-span-12 ">
						{/* Replace this with <Chat /> */}
						<Chat />
					</div>
				)}
				{/** 
                2. Itineraries (5 × 6) 
                → starts at column 4, row 1 
            **/}
				{showItineraries && (
					<div className="col-start-4 col-span-5 row-span-6 ">
						{/* Replace this with <Itineraries /> */}
						<Itineraries />
					</div>
				)}
				{/**
                3. Map (4 × 4)
                → starts at column 9, row 1
            **/}
				{showMap && (
					<div className="col-start-9 col-span-4 row-span-4 ">
						{/* Replace this with <Map /> */}
						<Map />
					</div>
				)}
				{/** 
				{/** 
                5. Budget (5 × 6) 
                → sits under “Itineraries,” so start at column 4, row 7 
                (Itineraries occupied rows 1–6 in columns 4–8)
            **/}
				{showBudget && (
					<div className="col-start-4 col-span-5 row-start-7 row-span-6  ">
						{/* Replace this with <Budget /> */}
						<Budget />
					</div>
				)}
				{/** 
                6. Document (4 × 4) 
                → sits under “Map,” so start at column 9, row 5 
                (Map occupied rows 1–4 in columns 9–12)
            **/}
				{showDocument && (
					<div className="col-start-9 col-span-4 row-start-5 row-span-4 ">
						{/* Replace this with <Document /> */}
						<Document />
					</div>
				)}
				{/**
                7. Gallery (4 × 4)
                → sits under “Document,” so start at column 9, row 9 
                (Document occupied rows 5–8 in columns 9–12)
            **/}
				{showGallery && (
					<div className="col-start-9 col-span-4 row-start-9 row-span-4 ">
						{/* Replace this with <Gallery /> */}
						<Gallery />
					</div>
				)}
			</div>
		</div>
	);
}
