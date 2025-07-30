import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectCurrentDay, selectDays } from '~/store/selectors/itinerariesSelectors';
import { updateActivity } from '~/store/slices/itinerariesSlice';
import { ActivityType, type Activity } from '~/types/itinerariesTypes';
import { BedIcon, UtensilsIcon, LandmarkIcon, ShoppingBagIcon, CarIcon, MapIcon, XIcon } from 'lucide-react';
import socketManager from '~/lib/socket';

const Icon = (type: ActivityType, size: number, color: string) => {
	switch (type) {
		case ActivityType.accommodation:
			return <BedIcon size={size} className={color} />;
		case ActivityType.food:
			return <UtensilsIcon size={size} className={color} />;
		case ActivityType.attraction:
			return <LandmarkIcon size={size} className={color} />;
		case ActivityType.shopping:
			return <ShoppingBagIcon size={size} className={color} />;
		case ActivityType.transportation:
			return <CarIcon size={size} className={color} />;
		case ActivityType.excursion:
			return <MapIcon size={size} className={color} />;
		default:
			return <LandmarkIcon size={size} className={color} />;
	}
};

interface EditActivityProps {
	activity: Activity;
	onClose: () => void;
}

export default function EditActivity({ activity, onClose }: EditActivityProps) {
	const [type, setType] = useState<ActivityType>(activity.type as ActivityType);
	const [title, setTitle] = useState(activity.title);
	const [time, setTime] = useState(activity.time);
	const [endTime, setEndTime] = useState(activity.endTime || '');
	const [notes, setNotes] = useState(activity.notes || '');
	const [error, setError] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
    const days = useAppSelector(selectDays);

	const dispatch = useAppDispatch();
	const currentDay = useAppSelector(selectCurrentDay);

	// Validate time inputs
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
	}, [time, endTime]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		
		if (!title.trim()) {
			setError('Activity title is required.');
			return;
		}

		if (!time) {
			setError('Start time is required.');
			return;
		}

		if (error) {
			return;
		}

		setIsSubmitting(true);

		try {
			const updatedActivity: Activity = {
				...activity,
				title: title.trim(),
				type: type,
				time: time,
				endTime: endTime || undefined,
				notes: notes.trim() || undefined,
			};

			// Call the backend to update the activity
			await socketManager.emitWithCallback('itinerary:activity:update', 15, {
				dayId: days[currentDay]._id ,
				activityId: activity._id,
				updatedActivity,
			});

			// Update local state
			dispatch(updateActivity({
				dayId: days[currentDay]._id,
				activity: updatedActivity,
			}));

			onClose();
		} catch (error) {
			console.error('Error updating activity:', error);
			setError('Failed to update activity. Please try again.');
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleCancel = () => {
		onClose();
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
			<div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 max-h-[90vh] overflow-hidden">
				{/* Header */}
				<div className="flex items-center justify-between p-6 border-b border-gray-200">
					<h2 className="text-xl font-semibold text-gray-900">Edit Activity</h2>
					<button
						onClick={handleCancel}
						className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
					>
						<XIcon size={20} />
					</button>
				</div>

				{/* Form */}
				<form onSubmit={handleSubmit} className="p-6 space-y-6">
					{/* Activity Type Selection */}
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-3">
							Activity Type
						</label>
						<div className="grid grid-cols-3 gap-2">
							{Object.values(ActivityType).map((activityType) => (
								<label
									key={activityType}
									className={`relative flex flex-col items-center gap-1 sm:gap-2 p-2 sm:p-3 rounded-lg border cursor-pointer transition-colors ${
										type === activityType 
											? 'border-sage bg-light-sage/60' 
											: 'border-gray-200 hover:border-[#5a8f7b] hover:bg-[#c3e2c2]/10'
									}`}
								>
									<input
										checked={type === activityType}
										onChange={() => setType(activityType)}
										type="radio"
										name="activityType"
										value={activityType}
										className="absolute inset-0 opacity-0 cursor-pointer"
									/>
									{Icon(activityType, 20, 'text-sage')}
									<span className="text-xs text-gray-600 text-center leading-tight">
										{activityType}
									</span>
								</label>
							))}
						</div>
					</div>

					{/* Title Input */}
					<div>
						<label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
							Activity Title *
						</label>
						<input
							id="title"
							type="text"
							value={title}
							onChange={(e) => setTitle(e.target.value)}
							className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sage focus:border-sage transition-colors"
							placeholder="Enter activity title"
							required
						/>
					</div>

					{/* Time Inputs */}
					<div className="grid grid-cols-2 gap-4">
						<div>
							<label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-2">
								Start Time *
							</label>
							<input
								id="startTime"
								type="time"
								value={time}
								onChange={(e) => setTime(e.target.value)}
								className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sage focus:border-sage transition-colors"
								required
							/>
						</div>
						<div>
							<label htmlFor="endTime" className="block text-sm font-medium text-gray-700 mb-2">
								End Time
							</label>
							<input
								id="endTime"
								type="time"
								value={endTime}
								onChange={(e) => setEndTime(e.target.value)}
								className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sage focus:border-sage transition-colors"
							/>
						</div>
					</div>

					{/* Notes Input */}
					<div>
						<label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
							Notes
						</label>
						<textarea
							id="notes"
							value={notes}
							onChange={(e) => setNotes(e.target.value)}
							rows={3}
							className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sage focus:border-sage transition-colors resize-none"
							placeholder="Add any additional notes or details..."
						/>
					</div>

					{/* Error Message */}
					{error && (
						<div className="p-3 bg-red-50 border border-red-200 rounded-lg">
							<p className="text-sm text-red-600">{error}</p>
						</div>
					)}

					{/* Action Buttons */}
					<div className="flex space-x-3 pt-4">
						<button
							type="button"
							onClick={handleCancel}
							className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={isSubmitting || !!error}
							className="flex-1 px-4 py-2 bg-sage hover:bg-[#4a7b69] disabled:bg-gray-300 text-white rounded-lg font-medium transition-colors disabled:cursor-not-allowed"
						>
							{isSubmitting ? 'Updating...' : 'Update Activity'}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
} 