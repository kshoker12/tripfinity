import React, { useEffect, useState } from 'react';
import Budget from '~/components/widgets/Budget';
import Chat from '~/components/widgets/Chat';
import DashboardModal from '~/components/DashboardModal';
import Document from '~/components/widgets/Document';
import Gallery from '~/components/widgets/Gallery';
import Itineraries from '~/components/widgets/Itineraries';
import Map from '~/components/widgets/Map';
import Dialog from '~/components/Dialog';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectUsers } from '~/store/selectors/appSelectors';
import { setActiveUser } from '~/store/slices/appSlice';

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
	const [show, setShow] = useState(false);

	return (
		<div className="flex-col-center m-5 h-full">
			<DashboardModal />
			<div className="w-full border border-black rounded-xl p-2 m-5">
				<div className="flex justify-between items-center">
					<span>My Trip</span>
					<div className="flex-row-center space-x-2">
						{users.map((user) => (
							<button className="text-center flex-col-center" onClick={() => dispatch(setActiveUser(user.id))}>
								<div className={`${activeUser === user.id ? 'bg-blue-100' : 'bg-none'} hover:opacity-50 ease-in-out duration-300 h-10 w-10 rounded-full border border-gray-600 flex-row-center `}>
									<i className="fas fa-user text-xl text-gray-600" />
								</div>
								<span className="text-center">{`${user.firstname} ${user.lastname}`}</span>
							</button>
						))}
					</div>
				</div>
				<div className="flex flex-row justify-start items-center space-x-4">
					{[
						{ widget: 'Chat', show: showChat, setShow: setShowChat },
						{ widget: 'Itineraries', show: showItineraries, setShow: setShowItineraries },
						{ widget: 'Map', show: showMap, setShow: setShowMap },
						{ widget: 'Budget', show: showBudget, setShow: setShowBudget },
						{ widget: 'Document', show: showDocument, setShow: setShowDocument },
						{ widget: 'Gallery', show: showGallery, setShow: setShowGallery },
					].map(({ widget, show, setShow }) => (
						<div className="flex-row-center" key={widget}>
							<input type="checkbox" defaultChecked={show} onClick={() => setShow(!show)} />
							<span>{widget}</span>
						</div>
					))}
				</div>
			</div>
			<div className="grid grid-cols-12 grid-rows-12 gap-4 w-full h-full max-h-[80vh]">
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
