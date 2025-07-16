import React, { useEffect, useState } from 'react';
import { XIcon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { addActivity, initActivity, setItineraryMode } from '~/store/slices/itinerariesSlice';
import { ActivityIcons, ActivityType, ItineraryMode } from '~/types/itinerariesTypes';
import { selectCurrentDay, selectDays, selectItineraryMode } from '~/store/selectors/itinerariesSelectors';
import { selectTrip } from '~/store/selectors/appSelectors';

const Icon = (type: ActivityType, size: number, color: string) => {
	const Val = ActivityIcons[type];
	return <Val size={size} className="color" />;
};

export default function AddActivity() {
	const dispatch = useAppDispatch();
	const days = useAppSelector(selectDays);
	const mode = useAppSelector(selectItineraryMode);
	const trip = useAppSelector(selectTrip);
	const currentDay = useAppSelector(selectCurrentDay);
	const [type, setType] = useState(ActivityType.accommodation);
	const [title, setTitle] = useState('');
	const [time, setTime] = useState('');
	const [notes, setNotes] = useState('');

	useEffect(() => {
		if (mode === ItineraryMode.ADD) {
			setTitle('');
			setType(ActivityType.accommodation);
			setTime('');
			setNotes('');
		}
	}, [mode]);

	return (
		<div className="bg-white w-full max-w-md border-l border-gray-200">
			<div className="flex justify-between items-center p-6 border-b border-gray-100 w-full">
				<h2 className="text-xl font-semibold text-gray-900">Add Activity</h2>
				<button onClick={() => dispatch(setItineraryMode(ItineraryMode.IDLE))} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
					<XIcon size={20} className="text-gray-500" />
				</button>
			</div>
			<div className="p-6 space-y-6 w-full">
				<div className="space-y-2">
					<div className="grid grid-cols-3 gap-3">
						{[ActivityType.accommodation, ActivityType.attraction, ActivityType.excursion, ActivityType.food, ActivityType.shopping, ActivityType.transportation].map((activity, index) => (
							<label
								key={index + 'value'}
								className={`relative flex-column items-center gap-2 p-3 rounded-lg border  cursor-pointer ${type === activity ? 'border-sage bg-light-sage/60' : 'border-gray-200 hover:border-[#5a8f7b] hover:bg-[#c3e2c2]/10 '} transition-colors`}
							>
								<input checked={type === activity} onChange={() => setType(activity)} type="radio" name="activityType" value={activity} className="absolute inset-0 opacity-0 cursor-pointer" />
								{Icon(activity, 24, 'text-sage')}
								<span className="text-xs text-gray-600 text-center">{activity}</span>
							</label>
						))}
					</div>
				</div>
				<div className="space-y-2">
					<label htmlFor="title" className="block text-sm font-medium text-gray-700">
						Activity Title
					</label>
					<input
						type="text"
						value={title}
						onChange={(e) => setTitle(e.target.value)}
						id="title"
						placeholder="e.g., Visit Tokyo Tower"
						className="w-full px-4 py-2 text-sm focus:outline-none rounded-lg border border-gray-200 focus:border-[#5a8f7b] focus:ring-2 focus:ring-[#c3e2c2] transition-colors"
					/>
				</div>
				<div className="gap-4">
					<div className="space-y-2">
						<label htmlFor="time" className="block text-sm font-medium text-gray-700">
							Time
						</label>
						<input value={time} onChange={(e) => setTime(e.target.value)} type="time" id="time" className="w-full text-sm px-4 py-2 rounded-lg border border-gray-200 focus:border-[#5a8f7b] focus:ring-2 focus:ring-[#c3e2c2] transition-colors" />
					</div>
				</div>
				<div className="space-y-2">
					<label htmlFor="notes" className="block text-sm font-medium text-gray-700">
						Notes (Optional)
					</label>
					<textarea
						id="notes"
						value={notes}
						onChange={(e) => setNotes(e.target.value)}
						rows={3}
						placeholder="Add any additional details..."
						className="w-full px-4 py-2 text-sm rounded-lg border border-gray-200 focus:border-[#5a8f7b] focus:ring-2 focus:ring-[#c3e2c2] transition-colors"
					/>
				</div>
				<div className="">
					<button
						onClick={() => {
							const activity = {
								trip_id: trip?._id,
								title,
								time: time.length > 0 ? time : '12:00',
								type,
								notes,
							};
							dispatch(initActivity(activity));
						}}
						disabled={[title.length].includes(0)}
						className="w-full bg-[#5a8f7b] hover:bg-[#4a7b69] disabled:bg-light-sage text-white py-3 px-4 rounded-full transition-colors duration-200"
					>
						Add Activity
					</button>
				</div>
			</div>
		</div>
	);
}
