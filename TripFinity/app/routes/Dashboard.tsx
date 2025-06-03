import React, { useEffect, useState } from 'react';
import Admin from '~/components/widgets/Admin';
import Budget from '~/components/widgets/Budget';
import Chat from '~/components/widgets/Chat';
import DashboardModal from '~/components/DashboardModal';
import Document from '~/components/widgets/Document';
import Gallery from '~/components/widgets/Gallery';
import Itineraries from '~/components/widgets/Itineraries';
import Map from '~/components/widgets/Map';

export default function Dashboard() {
	const [showChat, setShowChat] = useState(true);
	const [showItineraries, setShowItineraries] = useState(true);
	const [showMap, setShowMap] = useState(true);
	const [showAdmin, setShowAdmin] = useState(true);
	const [showBudget, setShowBudget] = useState(true);
	const [showDocument, setShowDocument] = useState(true);
	const [showGallery, setShowGallery] = useState(true);

	return (
		<div className="flex-col-center m-5 h-full">
			<DashboardModal />
			<div className="w-full border border-black rounded-xl p-2 m-5">
				<span>My Trip</span>
				<div className="flex flex-row justify-start items-center space-x-4">
					{[
						{ widget: 'Chat', show: showChat, setShow: setShowChat },
						{ widget: 'Itineraries', show: showItineraries, setShow: setShowItineraries },
						{ widget: 'Map', show: showMap, setShow: setShowMap },
						{ widget: 'Admin', show: showAdmin, setShow: setShowAdmin },
						{ widget: 'Budget', show: showBudget, setShow: setShowBudget },
						{ widget: 'Document', show: showDocument, setShow: setShowDocument },
						{ widget: 'Gallery', show: showGallery, setShow: setShowGallery },
					].map(({ widget, show, setShow }) => (
						<div className="flex-row-center">
							<input type="checkbox" checked={show} onClick={() => setShow(!show)} />
							<span>{widget}</span>
						</div>
					))}
				</div>
			</div>
			<div className="grid grid-cols-12 grid-rows-12 gap-4 w-full h-full">
				{showChat && (
					<div className="col-span-3 row-span-7 ">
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
                4. Admin (3 × 5) 
                → sits under “Chat,” so start at column 1, row 8 
                (Chat occupied rows 1–7 in columns 1–3)
            **/}
				{showAdmin && (
					<div className="col-start-1 col-span-3 row-start-8 row-span-5 ">
						{/* Replace this with <Admin /> */}
						<Admin />
					</div>
				)}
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
