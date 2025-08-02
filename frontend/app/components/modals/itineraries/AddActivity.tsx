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
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import dayjs, { type Dayjs } from 'dayjs';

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

	// Load cached recommendations on mount (but don't show them automatically)
	useEffect(() => {
		if (trip?._id) {
			const existingRecommendations = recommendationStorage.getRecommendations(trip._id);
			if (existingRecommendations && recommendationStorage.hasValidRecommendations(trip._id)) {
				setRecommendations(existingRecommendations);
				// Don't automatically show recommendations - keep form visible
			}
		}
	}, [trip?._id]);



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
				// Show error snackbar for parsing failure
				const errorSnackbar: SnackbarItem = {
					id: '',
					type: 'error',
					title: 'Parsing Error',
					message: 'Failed to parse recommendations. Please try again.',
					icon: '❌',
					timeout: 4
				};
				dispatch(registerSnackbarItems([errorSnackbar]));
			}
		} catch (error) {
			console.error('Error fetching recommendations:', error);
			// Show error snackbar for API failure
			const errorSnackbar: SnackbarItem = {
				id: '',
				type: 'error',
				title: 'API Error',
				message: 'Failed to fetch recommendations. Please try again.',
				icon: '❌',
				timeout: 5
			};
			dispatch(registerSnackbarItems([errorSnackbar]));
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
		<div className="flex flex-col h-fit lg:h-full bg-white">
			{/* Get Recommendations Button - only show when not viewing recommendations and in ADD mode */}
			{!showRecommendations && mode === ItineraryMode.ADD && (
				<div className="p-4 border-b border-gray-100 bg-white flex-shrink-0">
					<button
						onClick={handleGetRecommendations}
						disabled={isLoadingRecommendations}
						className="w-full bg-blue-100 text-blue-800 hover:bg-blue-200 disabled:bg-gray-200 disabled:text-gray-500 py-3 px-4 rounded-lg transition-all duration-200 text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm hover:shadow-md border border-blue-200"
					>
						{isLoadingRecommendations ? (
							<div className="flex items-center gap-2">
								<div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
								<span>Loading Recommendations...</span>
							</div>
						) : (
							<div className="flex items-center gap-2">
								<i className="fas fa-magic"></i>
								<span>Get Recommendations</span>
							</div>
						)}
					</button>
				</div>
			)}

			{/* Content */}
			<div className="flex-1 h-fit lg:h-full lg:overflow-y-auto">
				{/* Recommendations Section */}
				{showRecommendations ? (
					<div className="h-fit lg:h-full flex flex-col">
						{/* Recommendations Header with Refresh - Fixed */}
						<div className="p-4 border-b border-gray-100 bg-white z-50 flex-shrink-0">
							<h3 className="text-base font-semibold text-gray-900">Recommended Activities</h3>
							<div className="flex items-center justify-between mb-3">
								
								<div className="flex items-center gap-2">
									<button
										onClick={handleBackToForm}
										className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-all duration-200 font-medium"
									>
										Back to Form
									</button>
									<button
										onClick={handleRefreshRecommendations}
										disabled={isLoadingRecommendations}
										className="flex items-center gap-1 px-3 py-1.5 text-xs bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-md transition-all duration-200 disabled:opacity-50 font-medium shadow-sm border border-blue-200"
										title="Get new recommendations"
									>
										<RefreshCwIcon size={12} className={isLoadingRecommendations ? 'animate-spin' : ''} />
										<span>Get New Recommendations</span>
									</button>
								</div>
							</div>
						</div>
						
						{/* Scrollable Recommendations Content */}
						<div className="flex-1 overflow-y-auto p-4">
							<ActivityRecommendations
								recommendations={recommendations}
								onAddRecommendation={handleSelectRecommendation}
								isLoading={isLoadingRecommendations}
								streamingContent={streamingContent}
								expectedRecommendations={expectedRecommendations}
								streamingCards={streamingCards}
							/>
						</div>
					</div>
				) : (
					<div className="h-fit p-4 space-y-4">
						{/* Activity Type Selection */}
						<div className="space-y-2">
							<label className="block text-sm font-semibold text-gray-900">
								Activity Type
							</label>
							<div className="grid grid-cols-2 gap-2">
								{[ActivityType.accommodation, ActivityType.attraction, ActivityType.excursion, ActivityType.food, ActivityType.shopping, ActivityType.transportation].map((activity, index) => (
									<label
										key={index + 'value'}
										className={`relative flex flex-col items-center gap-1 p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
											type === activity 
												? 'border-sage bg-sage/10 shadow-sm' 
												: 'border-gray-200 hover:border-sage/50 hover:bg-gray-50'
										}`}
									>
										<input 
											checked={type === activity} 
											onClick={() => setType(activity)} 
											type="radio" 
											name="activityType" 
											value={activity} 
											className="absolute inset-0 opacity-0 cursor-pointer" 
										/>
										{Icon(activity, 20, type === activity ? 'text-sage' : 'text-gray-500')}
										<span className="text-xs text-gray-600 text-center font-medium">{activity}</span>
									</label>
								))}
							</div>
						</div>

						{/* Activity Title */}
						<div className="space-y-1">
							<label htmlFor="title" className="block text-sm font-semibold text-gray-900">
								Activity Title
							</label>
							<input
								type="text"
								value={title}
								onChange={(e) => setTitle(e.target.value)}
								id="title"
								placeholder="e.g., Visit Tokyo Tower"
								className="w-full px-3 py-2 text-sm focus:outline-none rounded-lg border-2 border-gray-200 focus:border-sage focus:ring-2 focus:ring-sage/10 transition-all duration-200"
							/>
						</div>

						{/* Time Selection */}
						<div className="grid grid-cols-2 gap-3">
							<div className="space-y-1">
								<label htmlFor="time" className="block text-sm font-semibold text-gray-900">
									Start Time
								</label>
								<LocalizationProvider dateAdapter={AdapterDayjs}>
									<TimePicker
										value={time ? dayjs(time, 'HH:mm') : null}
										onChange={(value) => {
											if (value && 'format' in value) {
												setTime(value.format('HH:mm'));
											} else {
												setTime('');
											}
										}}
										slotProps={{
											textField: {
												placeholder: 'Select time',
												className: 'w-full',
												size: "small",
												sx: {
													'& .MuiOutlinedInput-root': {
														borderRadius: '8px',
														border: '2px solid #e5e7eb',
														minHeight: '32px',
														height: '32px',
														'&:hover': {
															borderColor: '#10b981',
														},
														'&.Mui-focused': {
															borderColor: '#10b981',
															boxShadow: '0 0 0 2px rgba(16, 185, 129, 0.1)',
														},
													},
													'& .MuiOutlinedInput-input': {
														padding: '4px 6px',
														fontSize: '10px',
														height: '24px',
														boxSizing: 'border-box',
													},
												},
											},
										}}
									/>		
								</LocalizationProvider>
							</div>
							<div className="space-y-1">
								<label htmlFor="end-time" className="block text-sm font-semibold text-gray-900">
									End Time (Optional)
								</label>
								<LocalizationProvider dateAdapter={AdapterDayjs}>
									<TimePicker
										value={endTime ? dayjs(endTime, 'HH:mm') : null}
										onChange={(value) => {
											if (value && 'format' in value) {
												setEndTime(value.format('HH:mm'));
											} else {
												setEndTime('');
											}
										}}
										
										slotProps={{
											textField: {
												placeholder: 'Select time',
												className: 'w-full',
												size: "small",
												sx: {
													'& .MuiOutlinedInput-root': {
														borderRadius: '8px',
														border: '2px solid #e5e7eb',
														minHeight: '32px',
														height: '32px',
														'&:hover': {
															borderColor: '#10b981',
														},
														'&.Mui-focused': {
															borderColor: '#10b981',
															boxShadow: '0 0 0 2px rgba(16, 185, 129, 0.1)',
														},
													},
													'& .MuiOutlinedInput-input': {
														padding: '4px 6px',
														fontSize: '10px',
														height: '24px',
														boxSizing: 'border-box',
													},
												},
											},
										}}
									/>
								</LocalizationProvider>
							</div>
						</div>

						{/* Error Display */}
						{error && (
							<div className="p-3 bg-red-50 border border-red-200 rounded-lg">
								<p className="text-red-700 text-sm font-medium">{error}</p>
							</div>
						)}

						{/* Notes */}
						<div className="space-y-1">
							<label htmlFor="notes" className="block text-sm font-semibold text-gray-900">
								Notes (Optional)
							</label>
							<textarea
								id="notes"
								value={notes}
								onChange={(e) => setNotes(e.target.value)}
								rows={2}
								placeholder="Add any additional details..."
								className="w-full px-3 py-2 text-sm rounded-lg border-2 border-gray-200 focus:border-sage focus:ring-2 focus:ring-sage/10 transition-all duration-200 resize-none"
							/>
						</div>

						{/* Submit Button */}
						<button
							onClick={handleSubmit}
							disabled={[title.length, time.length].includes(0) || error !== null || isSubmitting}
							className="w-full bg-sage hover:bg-emerald-700 disabled:bg-gray-300 text-white py-3 px-4 rounded-lg transition-all duration-200 text-sm font-semibold shadow-sm hover:shadow-md disabled:opacity-50"
						>
							{isSubmitting ? (
								<div className="flex items-center justify-center gap-2">
									<div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
									<span>Saving...</span>
								</div>
							) : (
								<span>{mode === ItineraryMode.EDIT ? 'Update Activity' : 'Add Activity'}</span>
							)}
						</button>
					</div>
				)}
			</div>
		</div>
	);
}
