import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectCurrentDay, selectDays, selectItineraryMode } from '~/store/selectors/itinerariesSelectors';
import { initActivity } from '~/store/slices/itinerariesSlice';
import { ItineraryMode, ActivityType } from '~/types/itinerariesTypes';
import { BedIcon, UtensilsIcon, LandmarkIcon, ShoppingBagIcon, CarIcon, MapIcon } from 'lucide-react';
import ActivityRecommendations, { type ActivityRecommendation } from './ActivityRecommendations';
import { getActivityRecommendations } from '~/api/llm';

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

export default function AddActivity() {
	const [type, setType] = useState<ActivityType>(ActivityType.attraction);
	const [title, setTitle] = useState('');
	const [time, setTime] = useState('');
	const [endTime, setEndTime] = useState('');
	const [notes, setNotes] = useState('');
	const [error, setError] = useState<string | null>(null);
	const [showRecommendations, setShowRecommendations] = useState(false);
	const [recommendations, setRecommendations] = useState<ActivityRecommendation[]>([]);
	const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);
	const [selectedRecommendation, setSelectedRecommendation] = useState<ActivityRecommendation | null>(null);

	const dispatch = useAppDispatch();
	const trip = useAppSelector(selectTrip)!;
	const currentDay = useAppSelector(selectCurrentDay);
	const days = useAppSelector(selectDays);

	// Mock recommendations data - this would come from AI in the future
	const mockRecommendations: ActivityRecommendation[] = [
		{
			id: '1',
			title: 'Visit the Louvre Museum',
			type: 'attraction',
			description: 'Explore the world\'s largest art museum with masterpieces like the Mona Lisa',
			estimatedDuration: '3-4 hours',
			estimatedCost: '$17 per person',
			location: 'Rue de Rivoli, 75001 Paris',
			bestTime: 'Morning (9 AM - 12 PM)',
			notes: 'Book tickets online to skip the line. Free on first Sunday of each month.'
		},
		{
			id: '2',
			title: 'Eiffel Tower Sunset Visit',
			type: 'attraction',
			description: 'Experience breathtaking views of Paris from the iconic Eiffel Tower',
			estimatedDuration: '2-3 hours',
			estimatedCost: '$26 per person',
			location: 'Champ de Mars, 5 Avenue Anatole France',
			bestTime: 'Evening (6 PM - 9 PM)',
			notes: 'Best views during sunset. Book tickets in advance to avoid long queues.'
		},
		{
			id: '3',
			title: 'Seine River Dinner Cruise',
			type: 'food',
			description: 'Romantic dinner cruise along the Seine with gourmet French cuisine',
			estimatedDuration: '2.5 hours',
			estimatedCost: '$120 per person',
			location: 'Port de la Bourdonnais',
			bestTime: 'Evening (7 PM - 9:30 PM)',
			notes: 'Dress code: Smart casual. Includes 3-course meal and live entertainment.'
		},
		{
			id: '4',
			title: 'Montmartre Walking Tour',
			type: 'excursion',
			description: 'Explore the artistic neighborhood of Montmartre and Sacré-Cœur',
			estimatedDuration: '2-3 hours',
			estimatedCost: '$15 per person',
			location: 'Montmartre, 75018 Paris',
			bestTime: 'Afternoon (2 PM - 5 PM)',
			notes: 'Wear comfortable shoes. Great for photography and street art.'
		},
		{
			id: '5',
			title: 'Champs-Élysées Shopping',
			type: 'shopping',
			description: 'Shop at luxury boutiques and flagship stores on the famous avenue',
			estimatedDuration: '2-4 hours',
			estimatedCost: 'Varies',
			location: 'Avenue des Champs-Élysées',
			bestTime: 'Afternoon (1 PM - 6 PM)',
			notes: 'Visit Ladurée for famous macarons. Many stores close on Sundays.'
		}
	];

	// handleGetRecommendations now fetches and displays in this component
	const handleGetRecommendations = async () => {
		setIsLoadingRecommendations(true);
		
		try {
			// Get all current activities from all days
			const allActivities = days.flatMap(day => 
				day.activities?.map(activity => ({
					title: activity.title,
					type: activity.type,
					time: activity.time,
					notes: activity.notes
				})) || []
			);

			// Call the API with trip context and current activities
			const response = await getActivityRecommendations({
				tripName: trip.name,
				tripDescription: trip.description,
				startDate: trip.startDate,
				endDate: trip.endDate,
				destination: trip.name.includes(' to ') ? trip.name.split(' to ')[1] : trip.name,
				currentActivities: allActivities,
				numberOfPeople: trip.members?.length || 1,
				preferences: 'Looking for diverse activities to complement existing itinerary',
				budget: 'Flexible'
			});

			if (response && response.recommendations) {
				setRecommendations(response.recommendations);
				setShowRecommendations(true);
			} else {
				console.error('Invalid response format:', response);
				// Fallback to mock data if API fails
				setRecommendations(mockRecommendations);
				setShowRecommendations(true);
			}
		} catch (error) {
			console.error('Error fetching recommendations:', error);
			// Fallback to mock data if API fails
			setRecommendations(mockRecommendations);
			setShowRecommendations(true);
		} finally {
			setIsLoadingRecommendations(false);
		}
	};

	const handleSelectRecommendation = (recommendation: ActivityRecommendation) => {
		setSelectedRecommendation(recommendation);
		setTitle(recommendation.title);
		setNotes(recommendation.notes || '');
		
		// Map recommendation type to ActivityType
		const typeMap: Record<string, ActivityType> = {
			'attraction': ActivityType.attraction,
			'food': ActivityType.food,
			'shopping': ActivityType.shopping,
			'excursion': ActivityType.excursion,
			'transportation': ActivityType.transportation,
			'accommodation': ActivityType.accommodation
		};
		setType(typeMap[recommendation.type] || ActivityType.attraction);
		
		// Hide recommendations and show the form
		setShowRecommendations(false);
	};

	const handleBackToForm = () => {
		setShowRecommendations(false);
		setSelectedRecommendation(null);
	};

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
		<div className={`bg-white w-full border-l border-gray-200 h-full ${showRecommendations ? 'overflow-hidden' : 'overflow-y-auto'}`}>
			<div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-100 w-full flex-shrink">
				<h2 className="text-lg sm:text-xl font-semibold text-gray-900">
					{showRecommendations ? 'Recommendations' : 'Add Activity'}
				</h2>
				{showRecommendations && (
					<button
						onClick={handleBackToForm}
						className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors flex items-center space-x-2"
					>
						<i className="fas fa-arrow-left"/>
						<span>Back to Form</span>
					</button>
				)}
			</div>
			
			<div className={`p-4 sm:p-6 space-y-4 sm:space-y-6 w-full ${showRecommendations ? 'h-full overflow-hidden' : 'flex-grow'}`}>
				{/* Get Recommendations Button - only show when not viewing recommendations */}
				{!showRecommendations && (
					<div className="mb-6 flex-shrink">
						<button
							onClick={handleGetRecommendations}
							disabled={isLoadingRecommendations}
							className="w-full bg-[#5a8f7b] hover:bg-[#4a7b69] disabled:bg-light-sage text-white py-2.5 sm:py-3 px-3 sm:px-4 rounded-full transition-colors duration-200 text-sm sm:text-base font-medium flex items-center justify-center space-x-2 disabled:opacity-50"
						>
							{isLoadingRecommendations ? (
								<div className="flex items-center space-x-2">
									<div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
									<span>Loading Recommendations...</span>
								</div>
							) : (
								<div className="flex items-center space-x-2">
									<i className="fas fa-magic"></i>
									<span>Get Recommendations</span>
								</div>
							)}
						</button>
					</div>
				)}

				{/* Recommendations Section */}
				{showRecommendations ? (
					<div className="h-full overflow-y-auto pb-20">
						<ActivityRecommendations
							recommendations={recommendations}
							onAddRecommendation={handleSelectRecommendation}
						/>
					</div>
				) : (
					<>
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
					</>
				)}
			</div>
		</div>
	);
}
