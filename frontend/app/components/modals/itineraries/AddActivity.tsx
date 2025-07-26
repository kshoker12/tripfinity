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
	const mode = useAppSelector(selectItineraryMode);
	const trip = useAppSelector(selectTrip);
	const [type, setType] = useState(ActivityType.accommodation);
	const [title, setTitle] = useState('');
	const [endTime, setEndTime] = useState('');
	const [time, setTime] = useState('');
	const [notes, setNotes] = useState('');
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (mode === ItineraryMode.ADD) {
			setTitle('');
			setType(ActivityType.accommodation);
			setTime('');
			setNotes('');
			setEndTime('');
			setError(null);
		}
	}, [mode]);

	useEffect(() => {
		if (time.length > 0 && endTime.length > 0) {
			const [startHour, startMinute] = time.split(':').map(Number);
			const [endHour, endMinute] = endTime.split(':').map(Number);

			if (startHour > endHour || (startHour === endHour && startMinute >= endMinute)) {
				setError('End time must be after start time.');
			} else {
				setError(null);
			}
		} else {
			setError(null);
		}
	}, [time, endTime])

	return (
		<div className="bg-white w-full h-full border-l border-gray-200 overflow-y-auto">
			<div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-100 w-full">
				<h2 className="text-lg sm:text-xl font-semibold text-gray-900">Add Activity</h2>
			</div>
			<div className="p-4 sm:p-6 space-y-4 sm:space-y-6 w-full">
				<div className="space-y-2">
					<div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
						{[ActivityType.accommodation, ActivityType.attraction, ActivityType.excursion, ActivityType.food, ActivityType.shopping, ActivityType.transportation].map((activity, index) => (
							<label
								key={index + 'value'}
								className={`relative flex-column items-center gap-1 sm:gap-2 p-2 sm:p-3 rounded-lg border cursor-pointer ${type === activity ? 'border-sage bg-light-sage/60' : 'border-gray-200 hover:border-[#5a8f7b] hover:bg-[#c3e2c2]/10 '} transition-colors`}
							>
								<input checked={type === activity} onChange={() => setType(activity)} type="radio" name="activityType" value={activity} className="absolute inset-0 opacity-0 cursor-pointer" />
								{Icon(activity, 20, 'text-sage')}
								<span className="md:hidden lg:block block text-xs text-gray-600 text-center leading-tight">{activity}</span>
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
						className="w-full px-3 sm:px-4 py-2 text-sm focus:outline-none rounded-lg border border-gray-200 focus:border-[#5a8f7b] focus:ring-2 focus:ring-[#c3e2c2] transition-colors"
					/>
				</div>
				<div className="flex flex-col sm:flex-row justify-between items-start gap-4 relative">
					<div className="flex-1 space-y-2 w-full">
						<label htmlFor="time" className="block text-sm font-medium text-gray-700">
							Start Time
						</label>
						<input value={time} onChange={(e) => setTime(e.target.value)} type="time" id="time" className="w-full text-sm px-3 sm:px-4 py-2 rounded-lg border border-gray-200 focus:border-[#5a8f7b] focus:ring-2 focus:ring-[#c3e2c2] transition-colors" />
					</div>
					<div className="flex-1 space-y-2 w-full">
						<label htmlFor="time" className="block text-sm font-medium text-gray-700">
							End Time (Optional)
						</label>
						<input value={endTime} onChange={(e) => setEndTime(e.target.value)} type="time" id="end-time" className="w-full text-sm px-3 sm:px-4 py-2 rounded-lg border border-gray-200 focus:border-[#5a8f7b] focus:ring-2 focus:ring-[#c3e2c2] transition-colors" />
					</div>
					<div className={`${error ? 'absolute' : 'hidden'} -bottom-5 left-0 text-red-500 text-xs`}>
						<span>{error ?? ''}</span>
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
						className="w-full px-3 sm:px-4 py-2 text-sm rounded-lg border border-gray-200 focus:border-[#5a8f7b] focus:ring-2 focus:ring-[#c3e2c2] transition-colors"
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
							if (endTime.length > 0) {
								activity['endTime'] = endTime;
							}
							dispatch(initActivity(activity));
						}}
						disabled={[title.length, time.length].includes(0) || error !== null}
						className="w-full bg-[#5a8f7b] hover:bg-[#4a7b69] disabled:bg-light-sage text-white py-2.5 sm:py-3 px-3 sm:px-4 rounded-full transition-colors duration-200 text-sm sm:text-base"
					>
						Add Activity
					</button>
				</div>
			</div>
		</div>
	);
}
