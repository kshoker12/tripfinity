import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { searchUsers } from '~/api/users';
import { getTripRecommendation } from '~/api/llm';
import type { User } from '~/types/userTypes';
import type { TemplateTrip } from '~/types/appTypes';
import type { ReactSetter } from '~/utils/types';
import { useAppSelector } from '~/store/hooks';
import { selectUserProfile } from '~/store/selectors/userSelector';

interface TripInfo {
    name: string;
    startDate: string;
    endDate: string;
    numberOfPeople: number;
}

interface TripRecommendationForm {
    maxPricePerPerson: string;
    startingLocations: string[];
    numberOfPeople: string;
    numberOfRecommendations: string;
    startDate: string;
    endDate: string;
    customPreferences: string;
    includeTripHistory: boolean;
    tripHistory: TripInfo[];
}

interface TripRecommendationProps {
    setShowRecommendationModal: (show: boolean) => void;
    onOpenAddTripModal?: (tripData: TemplateTrip) => void;
    userTrips?: Array<{
        _id: string;
        name: string;
        startDate: string;
        endDate: string;
        members: Array<{ _id: string; firstName: string; lastName: string }>;
    }>;
}

export function TripRecommendation({ setShowRecommendationModal, onOpenAddTripModal, userTrips = [] }: TripRecommendationProps) {
    const userProfile = useAppSelector(selectUserProfile);
    
    const [form, setForm] = useState<TripRecommendationForm>({
        maxPricePerPerson: '',
        startingLocations: [''],
        numberOfPeople: '',
        numberOfRecommendations: '',
        startDate: '',
        endDate: '',
        customPreferences: '',
        includeTripHistory: false,
        tripHistory: [],
    });

    const [isLoading, setIsLoading] = useState(false);
    const [recommendations, setRecommendations] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [addingTripId, setAddingTripId] = useState<number | null>(null);
    const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});

    // Parse recommendations into individual trips
    const parseRecommendations = (recommendationsText: string) => {
        const trips = recommendationsText.split('---').filter(section => section.trim());
        return trips.map((trip, index) => {
            const lines = trip.trim().split('\n');
            const titleLine = lines.find(line => line.startsWith('## '));
            const title = titleLine ? titleLine.replace('## **', '').replace('**', '').trim() : `Trip ${index + 1}`;
            
            return {
                id: index,
                title,
                content: trip.trim()
            };
        });
    };

    const handleAddTrip = async (tripTitle: string, tripContent: string, tripId: number) => {
        if (!userProfile || !onOpenAddTripModal) return;
        
        setAddingTripId(tripId);
        
        try {
            // Extract information from the trip content
            const destinationMatch = tripContent.match(/\*\*📍 Destination:\*\* (.+)/);
            const descriptionMatch = tripContent.match(/\*\*✈️ Description:\*\* (.+)/);
            const destination = destinationMatch ? destinationMatch[1] : '';
            const description = descriptionMatch ? descriptionMatch[1] : '';

            // Create a template trip object with pre-filled data
            const templateTrip: TemplateTrip = {
                name: tripTitle,
                description: description || `AI recommended trip to ${destination}`,
                startDate: form.startDate || '', // Use form date if provided
                endDate: form.endDate || '', // Use form date if provided  
                members: [userProfile],
                photo: null
            };

            // Close the recommendation modal and open AddTrip modal with pre-filled data
            setShowRecommendationModal(false);
            onOpenAddTripModal(templateTrip);
            
        } catch (error) {
            console.error('Error preparing trip data:', error);
            alert('Failed to prepare trip data. Please try again.');
        } finally {
            setAddingTripId(null);
        }
    };

    const handleInputChange = (field: keyof TripRecommendationForm, value: string | boolean) => {
        if (field === 'includeTripHistory' && typeof value === 'boolean') {
            const tripHistory = value ? userTrips.map(trip => ({
                name: trip.name,
                startDate: trip.startDate,
                endDate: trip.endDate,
                numberOfPeople: trip.members.length
            })) : [];
            
            setForm(prev => ({
                ...prev,
                [field]: value,
                tripHistory
            }));
        } else {
            setForm(prev => ({
                ...prev,
                [field]: value
            }));
            
            // Validate numberOfRecommendations
            if (field === 'numberOfRecommendations' && typeof value === 'string') {
                const num = parseInt(value);
                if (value.trim() !== '' && (!isNaN(num) && num > 10)) {
                    setValidationErrors(prev => ({
                        ...prev,
                        numberOfRecommendations: 'Maximum 10 recommendations allowed'
                    }));
                } else {
                    setValidationErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors.numberOfRecommendations;
                        return newErrors;
                    });
                }
            }
            
            // Validate date range
            if ((field === 'startDate' || field === 'endDate') && typeof value === 'string') {
                const newForm = { ...form, [field]: value };
                if (newForm.startDate && newForm.endDate) {
                    const startDate = new Date(newForm.startDate);
                    const endDate = new Date(newForm.endDate);
                    
                    if (startDate > endDate) {
                        setValidationErrors(prev => ({
                            ...prev,
                            dateRange: 'Start date cannot be after end date'
                        }));
                    } else {
                        setValidationErrors(prev => {
                            const newErrors = { ...prev };
                            delete newErrors.dateRange;
                            return newErrors;
                        });
                    }
                } else {
                    setValidationErrors(prev => {
                        const newErrors = { ...prev };
                        delete newErrors.dateRange;
                        return newErrors;
                    });
                }
            }
        }
    };

    const handleLocationChange = (index: number, value: string) => {
        setForm(prev => ({
            ...prev,
            startingLocations: prev.startingLocations.map((loc, i) => 
                i === index ? value : loc
            )
        }));
    };

    const addLocation = () => {
        setForm(prev => ({
            ...prev,
            startingLocations: [...prev.startingLocations, '']
        }));
    };

    const removeLocation = (index: number) => {
        if (form.startingLocations.length > 1) {
            setForm(prev => ({
                ...prev,
                startingLocations: prev.startingLocations.filter((_, i) => i !== index)
            }));
        }
    };

    const handleRecommendTrip = async () => {
        // Check for validation errors before submitting
        if (Object.keys(validationErrors).length > 0) {
            setError('Please fix the validation errors before submitting.');
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setRecommendations(null);
        
        try {
            // Prepare the request data
            const requestData = {
                maxPricePerPerson: form.maxPricePerPerson || undefined,
                startingLocations: form.startingLocations.filter(loc => loc.trim() !== ''),
                numberOfPeople: form.numberOfPeople || undefined,
                numberOfRecommendations: form.numberOfRecommendations || undefined,
                startDate: form.startDate || undefined,
                endDate: form.endDate || undefined,
                customPreferences: form.customPreferences || undefined,
                tripHistory: form.includeTripHistory ? form.tripHistory : undefined,
                maxWordsPerRecommendation: 150, // Limit each recommendation to ~150 words for consistent card sizes
            };

            // Remove undefined fields
            Object.keys(requestData).forEach(key => {
                if (requestData[key] === undefined || (Array.isArray(requestData[key]) && requestData[key].length === 0)) {
                    delete requestData[key];
                }
            });

            const response = await getTripRecommendation(requestData);
            setRecommendations(response.recommendations);
        } catch (error) {
            console.error('Error getting trip recommendation:', error);
            setError('Failed to get trip recommendations. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AnimatePresence>
            <motion.div className="fixed inset-0 bg-white bg-opacity-40 backdrop-blur-sm z-50 flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                <motion.div className={`bg-white rounded-2xl p-8 w-full mx-4 control-shadow max-h-[90vh] overflow-y-auto ${recommendations ? 'max-w-6xl' : 'max-w-lg'}`}
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    transition={{ type: 'spring', duration: 0.4 }}
                >
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">Trip Recommendations</h2>
                        <div className="flex gap-2">
                            {!isLoading && recommendations && (
                                <button
                                    onClick={() => {
                                        setRecommendations(null);
                                        setError(null);
                                    }}
                                    className="px-4 py-2 text-sm bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors font-medium shadow-sm"
                                >
                                    ✏️ Edit Search
                                </button>
                            )}
                            <button 
                                onClick={() => setShowRecommendationModal(false)}
                                className="text-gray-500 hover:text-gray-700 text-2xl"
                            >
                                ×
                            </button>
                        </div>
                    </div>

                    {/* Loading State */}
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center py-16">
                            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mb-4"></div>
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">Finding your next adventure</h3>
                            <p className="text-gray-500 text-center">We're analyzing your preferences to create the perfect trip recommendations...</p>
                        </div>
                    )}

                    {/* Form or Results */}
                    {!isLoading && !recommendations && (
                        <div className="flex flex-col gap-4">
                        {/* Maximum Price Per Person */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Maximum Price Per Person <span className="text-gray-400">(Optional)</span>
                            </label>
                            <input 
                                type="number" 
                                placeholder="e.g., 2000"
                                value={form.maxPricePerPerson}
                                onChange={(e) => handleInputChange('maxPricePerPerson', e.target.value)}
                                className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Starting Locations */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Starting Location(s) <span className="text-gray-400">(Optional)</span>
                            </label>
                            {form.startingLocations.map((location, index) => (
                                <div key={index} className="flex gap-2 mb-2">
                                    <input 
                                        type="text" 
                                        placeholder="e.g., Vancouver, BC"
                                        value={location}
                                        onChange={(e) => handleLocationChange(index, e.target.value)}
                                        className="flex-1 border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                    {form.startingLocations.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeLocation(index)}
                                            className="px-3 py-2 text-red-600 hover:text-red-800 border border-red-300 rounded-md hover:bg-red-50 transition-colors"
                                        >
                                            ×
                                        </button>
                                    )}
                                </div>
                            ))}
                            <button
                                type="button"
                                onClick={addLocation}
                                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                            >
                                + Add another location
                            </button>
                        </div>

                        {/* Number of People */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Number of People <span className="text-gray-400">(Optional)</span>
                            </label>
                            <input 
                                type="number" 
                                placeholder="e.g., 4"
                                min="1"
                                value={form.numberOfPeople}
                                onChange={(e) => handleInputChange('numberOfPeople', e.target.value)}
                                className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Number of Recommendations */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Number of Recommendations <span className="text-gray-400">(Optional)</span>
                            </label>
                            <input 
                                type="number" 
                                placeholder="e.g., 3"
                                min="1"
                                max="10"
                                value={form.numberOfRecommendations}
                                onChange={(e) => handleInputChange('numberOfRecommendations', e.target.value)}
                                className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                            {validationErrors.numberOfRecommendations && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.numberOfRecommendations}</p>
                            )}
                        </div>

                        {/* Date Selection */}
                        <div>
                            <p className="text-sm font-medium text-gray-700 mb-2">
                                Select dates <span className="text-gray-400">(optional)</span>
                            </p>
                            
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-xs text-gray-600 mb-1">Start Date</label>
                                    <input 
                                        type="date" 
                                        value={form.startDate}
                                        onChange={(e) => handleInputChange('startDate', e.target.value)}
                                        className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-600 mb-1">End Date</label>
                                    <input 
                                        type="date" 
                                        value={form.endDate}
                                        onChange={(e) => handleInputChange('endDate', e.target.value)}
                                        className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            {validationErrors.dateRange && (
                                <p className="text-red-500 text-sm mt-1">{validationErrors.dateRange}</p>
                            )}
                        </div>

                        {/* Custom Preferences */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Custom Preferences <span className="text-gray-400">(Optional)</span>
                            </label>
                            <textarea 
                                placeholder="e.g., Beach destinations, cultural experiences, adventure activities..."
                                value={form.customPreferences}
                                onChange={(e) => handleInputChange('customPreferences', e.target.value)}
                                rows={3}
                                className="w-full border rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                            />
                        </div>

                        {/* Include Trip History */}
                        <div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="includeTripHistory"
                                    checked={form.includeTripHistory}
                                    onChange={(e) => handleInputChange('includeTripHistory', e.target.checked)}
                                    className="rounded"
                                />
                                <label htmlFor="includeTripHistory" className="text-sm font-medium text-gray-700">
                                    Include previous, upcoming, and active trip information
                                </label>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                This helps provide more personalized recommendations based on your travel history
                            </p>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                                <p className="text-sm text-red-600">{error}</p>
                            </div>
                        )}

                        {/* Submit Button */}
                        <div className="mt-6">
                            <button 
                                onClick={handleRecommendTrip}
                                disabled={isLoading}
                                className="w-full px-4 py-3 rounded-lg bg-blue-100 text-blue-800 hover:bg-blue-200 disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed transition duration-200 font-medium shadow-md hover:shadow-lg"
                            >
                                Recommend Trip
                            </button>
                        </div>
                        </div>
                    )}

                    {/* Results Section */}
                    {!isLoading && recommendations && (
                        <div className="flex flex-col gap-6">
                            {/* Recommendations Display */}
                            <div className="max-h-[60vh] overflow-y-auto">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {recommendations && parseRecommendations(recommendations).map((trip) => (
                                        <div key={trip.id} className="bg-gray-50 border border-gray-200 rounded-lg p-6 relative flex flex-col">
                                            {/* Add Trip Button */}
                                            <button
                                                onClick={() => handleAddTrip(trip.title, trip.content, trip.id)}
                                                disabled={addingTripId === trip.id}
                                                className="absolute top-4 right-4 px-3 py-1 bg-green-100 text-green-700 rounded-full hover:bg-green-200 disabled:bg-gray-200 disabled:text-gray-500 transition-colors text-sm font-medium z-10"
                                            >
                                                {addingTripId === trip.id ? 'Opening...' : '+ Add Trip'}
                                            </button>
                                            
                                            {/* Trip Content */}
                                            <div className="prose prose-sm max-w-none text-gray-700 flex-1 mt-8">
                                                <ReactMarkdown
                                                    components={{
                                                        h1: ({children}) => <h1 className="text-lg font-bold text-gray-800 mb-3 mt-0">{children}</h1>,
                                                        h2: ({children}) => <h2 className="text-base font-bold text-gray-800 mb-2 mt-0 border-b border-gray-300 pb-1">{children}</h2>,
                                                        h3: ({children}) => <h3 className="text-sm font-semibold text-gray-800 mb-2 mt-2">{children}</h3>,
                                                        p: ({children}) => <p className="text-gray-700 mb-2 leading-relaxed text-sm">{children}</p>,
                                                        strong: ({children}) => <strong className="font-semibold text-gray-800">{children}</strong>,
                                                        em: ({children}) => <em className="italic text-gray-600">{children}</em>,
                                                        ul: ({children}) => <ul className="list-disc list-inside mb-2 text-gray-700 space-y-1 text-sm">{children}</ul>,
                                                        ol: ({children}) => <ol className="list-decimal list-inside mb-2 text-gray-700 space-y-1 text-sm">{children}</ol>,
                                                        li: ({children}) => <li className="mb-1 text-sm">{children}</li>
                                                    }}
                                                >
                                                    {trip.content}
                                                </ReactMarkdown>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}