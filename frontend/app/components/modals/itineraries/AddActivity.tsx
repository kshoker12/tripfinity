import React, { useState, useEffect, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectCurrentDay, selectDays, selectItineraryMode, selectEditingActivity } from '~/store/selectors/itinerariesSelectors';
import { initActivity, updateActivity, clearEditingActivity } from '~/store/slices/itinerariesSlice';
import { ItineraryMode, ActivityType, type Activity } from '~/types/itinerariesTypes';
import { BedIcon, UtensilsIcon, LandmarkIcon, ShoppingBagIcon, CarIcon, MapIcon, XIcon, RefreshCwIcon } from 'lucide-react';
import ActivityRecommendations, { type ActivityRecommendation } from './ActivityRecommendations';
import { getActivityRecommendations, getActivityRecommendationsStream } from '~/api/llm';
import socketManager from '~/lib/socket';
import { recommendationStorage } from '~/utils/recommendationStorage';
import { registerSnackbarItems } from '~/store/slices/snackbarSlice';
import type { SnackbarItem } from '~/types/snackbarTypes';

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

interface AddActivityProps {
	onCancelEdit?: () => void;
}

export default function AddActivity({ onCancelEdit }: AddActivityProps) {
	const editingActivity = useAppSelector(selectEditingActivity);
	const mode = useAppSelector(selectItineraryMode);
	
	const [type, setType] = useState<ActivityType>(editingActivity ? (editingActivity.type as ActivityType) : ActivityType.attraction);
	const [title, setTitle] = useState(editingActivity?.title || '');
	const [time, setTime] = useState(editingActivity?.time || '');
	const [endTime, setEndTime] = useState(editingActivity?.endTime || '');
	const [notes, setNotes] = useState(editingActivity?.notes || '');
	const [error, setError] = useState<string | null>(null);
	const [showRecommendations, setShowRecommendations] = useState(false);
	const [recommendations, setRecommendations] = useState<ActivityRecommendation[]>([]);
	const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);
	const [selectedRecommendation, setSelectedRecommendation] = useState<ActivityRecommendation | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	
	// Streaming state
	const [streamingContent, setStreamingContent] = useState<string>('');
	const [expectedRecommendations, setExpectedRecommendations] = useState<number>(3);
	const [streamingCards, setStreamingCards] = useState<Array<{id: number, content: string}>>([]);

	const dispatch = useAppDispatch();
	const trip = useAppSelector(selectTrip)!;
	const currentDay = useAppSelector(selectCurrentDay);
	const days = useAppSelector(selectDays);

	// Parse streaming content into individual cards as data arrives
	const parseStreamingIntoCards = useCallback((content: string, expectedCount: number): Array<{id: number, content: string}> => {
		const activities = content.split('---').filter(section => section.trim());
		const cards: Array<{id: number, content: string}> = [];
		
		for (let i = 0; i < expectedCount; i++) {
			const activityContent = activities[i] || '';
			cards.push({
				id: i,
				content: activityContent.trim()
			});
		}
		
		return cards;
	}, []);

	// Update streaming cards when content changes
	useEffect(() => {
		if (streamingContent && expectedRecommendations > 0) {
			const cards = parseStreamingIntoCards(streamingContent, expectedRecommendations);
			setStreamingCards(cards);
		}
	}, [streamingContent, expectedRecommendations, parseStreamingIntoCards]);

	// Update form when editingActivity changes or mode changes
	useEffect(() => {
		if (editingActivity && mode === ItineraryMode.EDIT) {
			setType(editingActivity.type as ActivityType);
			setTitle(editingActivity.title);
			setTime(editingActivity.time);
			setEndTime(editingActivity.endTime || '');
			setNotes(editingActivity.notes || '');
			setError(null);
			setShowRecommendations(false);
			setStreamingContent('');
		} else if (mode === ItineraryMode.ADD) {
			// Reset form when in ADD mode
			setType(ActivityType.attraction);
			setTitle('');
			setTime('');
			setEndTime('');
			setNotes('');
			setError(null);
			// Don't hide recommendations if we have cached ones
			if (!(trip?._id && recommendationStorage.hasValidRecommendations(trip._id))) {
				setShowRecommendations(false);
			}
			setStreamingContent('');
		}
	}, [editingActivity, mode, trip?._id]);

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

	// Check for existing recommendations on mount
	useEffect(() => {
		if (trip?._id) {
			const existingRecommendations = recommendationStorage.getRecommendations(trip._id);
			if (existingRecommendations && recommendationStorage.hasValidRecommendations(trip._id)) {
				setRecommendations(existingRecommendations);
				setShowRecommendations(true);
			}
		}
	}, [trip?._id]);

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

	const handleGetRecommendations = async () => {
		// Check if we have valid recommendations in localStorage first
		if (trip?._id && recommendationStorage.hasValidRecommendations(trip._id)) {
			const storedRecommendations = recommendationStorage.getRecommendations(trip._id);
			if (storedRecommendations) {
				setRecommendations(storedRecommendations);
				setStreamingCards([]); // Clear streaming cards when showing cached
				setShowRecommendations(true);
				return;
			}
		}

		setIsLoadingRecommendations(true);
		setStreamingContent('');
		setExpectedRecommendations(3);
		setShowRecommendations(true);
		
		// Pre-create empty cards for streaming
		const emptyCards = Array.from({ length: 3 }, (_, i) => ({
			id: i,
			content: ''
		}));
		setStreamingCards(emptyCards);
		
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

			// Use streaming API for real-time updates
			let accumulatedContent = '';
			await getActivityRecommendationsStream({
				tripName: trip.name,
				tripDescription: trip.description,
				startDate: trip.startDate,
				endDate: trip.endDate,
				destination: trip.name.includes(' to ') ? trip.name.split(' to ')[1] : trip.name,
				currentActivities: allActivities,
				numberOfPeople: trip.members?.length || 1,
				preferences: 'Looking for diverse activities to complement existing itinerary',
				budget: 'Flexible',
				numberOfRecommendations: 3
			}, (token: string) => {
				accumulatedContent += token;
				setStreamingContent(accumulatedContent);
			});

			// After streaming is complete, parse and save to localStorage
			
			// Parse the final streaming content into recommendations
			try {
				const finalContent = accumulatedContent;
				const activities = finalContent.split('---').filter(section => section.trim());
				
				// Convert streaming content to ActivityRecommendation format
				const parsedRecommendations: ActivityRecommendation[] = activities.map((activity, index) => {
					const titleMatch = activity.match(/## \*\*(.+?)\*\*/);
					const typeMatch = activity.match(/\*\*🎯 Type:\*\* (.+)/);
					const descriptionMatch = activity.match(/\*\*📝 Description:\*\* (.+)/);
					const durationMatch = activity.match(/\*\*⏱️ Duration:\*\* (.+)/);
					const costMatch = activity.match(/\*\*💰 Cost:\*\* (.+)/);
					const locationMatch = activity.match(/\*\*📍 Location:\*\* (.+)/);
					const bestTimeMatch = activity.match(/\*\*🌅 Best Time:\*\* (.+)/);
					const notesMatch = activity.match(/\*\*💡 Notes:\*\* (.+)/);
					
					return {
						id: (index + 1).toString(),
						title: titleMatch ? titleMatch[1] : `Activity ${index + 1}`,
						type: typeMatch ? typeMatch[1] : 'attraction',
						description: descriptionMatch ? descriptionMatch[1] : '',
						estimatedDuration: durationMatch ? durationMatch[1] : '',
						estimatedCost: costMatch ? costMatch[1] : '',
						location: locationMatch ? locationMatch[1] : '',
						bestTime: bestTimeMatch ? bestTimeMatch[1] : '',
						notes: notesMatch ? notesMatch[1] : ''
					};
				});
				

				
				// Save to localStorage
				if (trip?._id) {
					recommendationStorage.saveRecommendations(trip._id, parsedRecommendations);
				}
				
				// Update recommendations state
				setRecommendations(parsedRecommendations);
				
				// Show success snackbar
				const successSnackbar: SnackbarItem = {
					id: '',
					type: 'success',
					title: 'Recommendations Ready',
					message: `${parsedRecommendations.length} activity recommendations loaded`,
					icon: '✨',
					timeout: 3
				};
				dispatch(registerSnackbarItems([successSnackbar]));
			} catch (parseError) {
				console.error('Error parsing streaming recommendations:', parseError);
				// Fallback to mock data if parsing fails
				if (trip?._id) {
					recommendationStorage.saveRecommendations(trip._id, mockRecommendations);
				}
				setRecommendations(mockRecommendations);
				
				// Show neutral snackbar for fallback data
				const neutralSnackbar: SnackbarItem = {
					id: '',
					type: 'neutral',
					title: 'Using Sample Data',
					message: 'Showing sample recommendations while AI service is unavailable',
					icon: '📋',
					timeout: 4
				};
				dispatch(registerSnackbarItems([neutralSnackbar]));
			}
		} catch (error) {
			console.error('Error fetching recommendations:', error);
			// Fallback to mock data if API fails
			if (trip?._id) {
				recommendationStorage.saveRecommendations(trip._id, mockRecommendations);
			}
			setRecommendations(mockRecommendations);
			
			// Show warning snackbar for API failure
			const warningSnackbar: SnackbarItem = {
				id: '',
				type: 'warning',
				title: 'AI Service Unavailable',
				message: 'Showing sample recommendations. Please try again later.',
				icon: '⚠️',
				timeout: 5
			};
			dispatch(registerSnackbarItems([warningSnackbar]));
		} finally {
			setIsLoadingRecommendations(false);
		}
	};

	// Helper function to extract activity information from streaming content
	const extractActivityFromContent = (content: string) => {
		const titleMatch = content.match(/## \*\*(.+?)\*\*/);
		const typeMatch = content.match(/\*\*🎯 Type:\*\* (.+)/);
		const descriptionMatch = content.match(/\*\*📝 Description:\*\* (.+)/);
		const notesMatch = content.match(/\*\*💡 Notes:\*\* (.+)/);
		
		return {
			title: titleMatch ? titleMatch[1] : 'Activity',
			type: typeMatch ? typeMatch[1] : 'attraction',
			description: descriptionMatch ? descriptionMatch[1] : '',
			notes: notesMatch ? notesMatch[1] : ''
		};
	};

	const handleSelectRecommendation = (recommendation: ActivityRecommendation | {id: number, content: string}) => {
		// Handle streaming card format
		if ('content' in recommendation) {
			const extracted = extractActivityFromContent(recommendation.content);
			setTitle(extracted.title);
			setNotes(extracted.notes);
			
			// Map recommendation type to ActivityType
			const typeMap: Record<string, ActivityType> = {
				'attraction': ActivityType.attraction,
				'food': ActivityType.food,
				'shopping': ActivityType.shopping,
				'excursion': ActivityType.excursion,
				'transportation': ActivityType.transportation,
				'accommodation': ActivityType.accommodation
			};
			setType(typeMap[extracted.type] || ActivityType.attraction);
		} else {
			// Handle static recommendation format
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
		}
		
		// Hide recommendations and show the form
		setShowRecommendations(false);
	};

	const handleBackToForm = () => {
		setShowRecommendations(false);
		setSelectedRecommendation(null);
	};

	const handleRefreshRecommendations = async () => {
		// Clear existing recommendations and fetch new ones
		if (trip?._id) {
			recommendationStorage.clearRecommendations(trip._id);
		}
		setStreamingContent('');
		setStreamingCards([]);
		setRecommendations([]);
		await handleGetRecommendations();
		
		// Show success snackbar
	};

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
			if (editingActivity && mode === ItineraryMode.EDIT) {
				// Update existing activity
				const updatedActivity: Activity = {
					...editingActivity,
					title: title.trim(),
					type: type,
					time: time,
					endTime: endTime || undefined,
					notes: notes.trim() || undefined,
				};

				// Call the backend to update the activity
				await socketManager.emitWithCallback('itinerary:activity:update', 15, {
					dayId: days[currentDay]._id,
					activityId: editingActivity._id,
					updatedActivity,
				});

				// Update local state
				dispatch(updateActivity({
					dayId: days[currentDay]._id,
					activity: updatedActivity,
				}));

				// Show success snackbar
				const successSnackbar: SnackbarItem = {
					id: '',
					type: 'success',
					title: 'Activity Updated',
					message: `"${title.trim()}" has been updated successfully`,
					icon: '✏️',
					timeout: 4
				};
				dispatch(registerSnackbarItems([successSnackbar]));

				// Clear editing state and switch to ADD mode
				dispatch(clearEditingActivity());
				if (onCancelEdit) {
					onCancelEdit();
				}
			} else {
				// Add new activity
				const newActivity = {
					trip_id: trip._id,
					itinerary_id: days[currentDay]._id,
					title: title.trim(),
					time: time,
					endTime: endTime || undefined,
					type: type,
					notes: notes.trim() || undefined,
				};

				await dispatch(initActivity(newActivity));

				// Show success snackbar
				const successSnackbar: SnackbarItem = {
					id: '',
					type: 'success',
					title: 'Activity Added',
					message: `"${title.trim()}" has been added to your itinerary`,
					icon: '➕',
					timeout: 4
				};
				dispatch(registerSnackbarItems([successSnackbar]));
			}
		} catch (error) {
			console.error('Error saving activity:', error);
			
			// Show error snackbar
			const errorSnackbar: SnackbarItem = {
				id: '',
				type: 'error',
				title: 'Operation Failed',
				message: editingActivity && mode === ItineraryMode.EDIT 
					? 'Failed to update activity. Please try again.' 
					: 'Failed to add activity. Please try again.',
				icon: '❌',
				timeout: 5
			};
			dispatch(registerSnackbarItems([errorSnackbar]));
			
			setError(editingActivity && mode === ItineraryMode.EDIT ? 'Failed to update activity. Please try again.' : 'Failed to add activity. Please try again.');
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="bg-white w-full border-l border-gray-200 h-full overflow-hidden overflow-y-auto">
			<div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-100 w-full flex-shrink">
				<h2 className="text-lg sm:text-xl font-semibold text-gray-900">
					{showRecommendations ? 'Recommendations' : (mode === ItineraryMode.EDIT ? 'Edit Activity' : 'Add Activity')}
				</h2>
				<div className="flex items-center space-x-2">
					{mode === ItineraryMode.EDIT && !showRecommendations && (
						<button
							onClick={onCancelEdit}
							className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
						>
							<XIcon size={20} />
						</button>
					)}
					{showRecommendations && (
						<button
							onClick={handleBackToForm}
							className="px-3 py-1.5 text-sm text-sage hover:bg-light-sage/20 rounded-lg transition-colors"
						>
							Back to Form
						</button>
					)}
				</div>
			</div>
			
			<div className={`p-4 sm:p-6 space-y-4 sm:space-y-6 w-full ${showRecommendations ? 'h-full overflow-hidden' : 'flex-grow'}`}>
				{/* Get Recommendations Button - only show when not viewing recommendations and in ADD mode */}
				{!showRecommendations && mode === ItineraryMode.ADD && (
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
									<span>
										Get Recommendations
									</span>
								</div>
							)}
						</button>
					</div>
				)}

				{/* Recommendations Section */}
				{showRecommendations ? (
					<div className="h-full overflow-y-auto pb-20">
						{/* Recommendations Header with Refresh */}
						<div className="flex items-center justify-start  mb-4 ">
							<button
								onClick={handleRefreshRecommendations}
								disabled={isLoadingRecommendations}
								className="flex items-center space-x-2 px-3 py-1.5 text-sm text-sage hover:bg-sage hover:text-white rounded-lg transition-colors duration-200 disabled:opacity-50"
								title="Get new recommendations"
							>
								<RefreshCwIcon size={14} className={isLoadingRecommendations ? 'animate-spin' : ''} />
								<span>Get New Recommendations</span>
							</button>
						</div>
						
						<ActivityRecommendations
							recommendations={recommendations}
							onAddRecommendation={handleSelectRecommendation}
							isLoading={isLoadingRecommendations}
							streamingContent={streamingContent}
							expectedRecommendations={expectedRecommendations}
							streamingCards={streamingCards}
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
										<input checked={type === activity} onClick ={() => setType(activity)} type="radio" name="activityType" value={activity} className="absolute inset-0 opacity-0 cursor-pointer" />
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
								onClick={handleSubmit}
								disabled={[title.length, time.length].includes(0) || error !== null || isSubmitting}
								className="w-full bg-[#5a8f7b] hover:bg-[#4a7b69] disabled:bg-light-sage text-white py-2.5 sm:py-3 px-3 sm:px-4 rounded-full transition-colors duration-200 text-sm sm:text-base"
							>
								{isSubmitting ? (
									<div className="flex items-center space-x-2">
										<div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
										<span>Saving...</span>
									</div>
								) : (
									<span>{mode === ItineraryMode.EDIT ? 'Update Activity' : 'Add Activity'}</span>
								)}
							</button>

						</div>
					</>
				)}
			</div>
		</div>
	);
}
