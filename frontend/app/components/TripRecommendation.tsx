import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { searchUsers } from '~/api/users';
import { getTripRecommendationStream } from '~/api/llm';
import type { User } from '~/types/userTypes';
import type { TemplateTrip } from '~/types/appTypes';
import type { ReactSetter } from '~/utils/types';
import { useAppSelector } from '~/store/hooks';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { useOutsideClick } from '~/utils/hooks';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { type Dayjs } from 'dayjs';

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

    // Helper function to validate date range
    const validateDateRange = useCallback((startDate: string, endDate: string) => {
        if (!startDate || !endDate) return null;
        
        const start = dayjs(startDate);
        const end = dayjs(endDate);
        
        if (start.isAfter(end)) {
            return 'Start date cannot be after end date';
        }
        
        if (start.isBefore(dayjs(), 'day')) {
            return 'Start date cannot be in the past';
        }
        
        return null;
    }, []);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [addingTripId, setAddingTripId] = useState<number | null>(null);
    const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
    const [streamingContent, setStreamingContent] = useState<string>('');
    const [expectedRecommendations, setExpectedRecommendations] = useState<number>(0);
    const [streamingCards, setStreamingCards] = useState<Array<{id: number, content: string}>>([]);
    const tripRecommendationRef = useRef<HTMLDivElement>(null);
    const tripRecommendationFormRef = useRef<HTMLDivElement>(null);

    // Custom outside click handler that ignores MUI date picker popups
    const handleOutsideClick = useCallback((event: MouseEvent) => {
        // Check if the click target is inside the modal or is a MUI date picker element
        const target = event.target as Element;
        
        // Don't close if clicking on MUI date picker elements
        if (target.closest('.MuiPickersPopper-root') || 
            target.closest('.MuiPaper-root') || 
            target.closest('.MuiPickersLayout-root') ||
            target.closest('.MuiDateCalendar-root') ||
            target.closest('.MuiDayCalendar-root') ||
            target.closest('.MuiPickersDay-root')) {
            return;
        }
        
        // Don't close if clicking inside the modal
        if (tripRecommendationRef.current && tripRecommendationRef.current.contains(target)) {
            return;
        }
        
        // Close the modal
        setShowRecommendationModal(false);
    }, [setShowRecommendationModal]);

    useEffect(() => {
        document.addEventListener('mousedown', handleOutsideClick);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        };
    }, [handleOutsideClick]);

    // Parse streaming content into individual cards as data arrives
    const parseStreamingIntoCards = useCallback((content: string, expectedCount: number): Array<{id: number, content: string}> => {
        const trips = content.split('---').filter(section => section.trim());
        const cards: Array<{id: number, content: string}> = [];
        
        for (let i = 0; i < expectedCount; i++) {
            const tripContent = trips[i] || '';
            cards.push({
                id: i,
                content: tripContent.trim()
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

    // Parse recommendations into individual trips (kept for compatibility)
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

    // Helper function to extract trip title from content
    const extractTripTitle = useCallback((content: string, fallbackId: number): string => {
        if (!content.trim()) return `Trip ${fallbackId + 1}`;
        
        const lines = content.split('\n');
        const titleLine = lines.find(line => line.startsWith('## '));
        return titleLine ? titleLine.replace('## **', '').replace('**', '').trim() : `Trip ${fallbackId + 1}`;
    }, []);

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

    const handleInputChange = useCallback((field: keyof TripRecommendationForm, value: string | boolean) => {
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
            
            // Debounced validation for performance
            setTimeout(() => {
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
                    const dateError = validateDateRange(newForm.startDate, newForm.endDate);
                    
                    if (dateError) {
                        setValidationErrors(prev => ({
                            ...prev,
                            dateRange: dateError
                        }));
                    } else {
                        setValidationErrors(prev => {
                            const newErrors = { ...prev };
                            delete newErrors.dateRange;
                            return newErrors;
                        });
                    }
                }
            }, 300); // 300ms debounce
        }
    }, [form, userTrips]);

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
        setStreamingContent('');
        
        // Set expected number of recommendations for pre-creating cards
        const expectedCount = form.numberOfRecommendations ? parseInt(form.numberOfRecommendations) : 3;
        setExpectedRecommendations(expectedCount);
        
        // Pre-create empty cards for streaming
        const emptyCards = Array.from({ length: expectedCount }, (_, i) => ({
            id: i,
            content: ''
        }));
        setStreamingCards(emptyCards);
        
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
                maxWordsPerRecommendation: 120, // Reduced for faster generation
            };

            // Remove undefined fields
            Object.keys(requestData).forEach(key => {
                if (requestData[key] === undefined || (Array.isArray(requestData[key]) && requestData[key].length === 0)) {
                    delete requestData[key];
                }
            });

            // Always use streaming for real-time updates
            await getTripRecommendationStream(requestData, (token: string) => {
                setStreamingContent(prev => prev + token);
            });
        } catch (error) {
            console.error('Error getting trip recommendation:', error);
            setError('Failed to get trip recommendations. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AnimatePresence>
            <motion.div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}   
            >
                <motion.div className={`bg-white rounded-2xl w-full mx-4 control-shadow max-h-[90vh] flex flex-col ${(streamingContent || streamingCards.length > 0) ? 'max-w-6xl' : 'max-w-lg'}`}
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    ref={tripRecommendationRef}
                    transition={{ type: 'spring', duration: 0.3, damping: 25 }} // Faster, less bouncy animation
                >
                    {/* Fixed Header */}
                    <div className="flex justify-between items-center p-8 pb-6 border-b border-gray-100 flex-shrink-0">
                        <h2 className="text-2xl font-bold">Trip Recommendations</h2>
                        <div className="flex gap-2">
                            {!isLoading && (streamingContent || streamingCards.length > 0) && (
                                <button
                                    onClick={() => {
                                        setStreamingContent('');
                                        setStreamingCards([]);
                                        setExpectedRecommendations(0);
                                        setError(null);
                                    }}
                                    className="px-4 py-2 text-sm bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors font-medium shadow-sm"
                                >
                                    Edit Search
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
                    
                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-y-auto p-8 pt-6">

                    {/* Loading State with Pre-created Cards */}
                    {isLoading && (
                        <div className="flex flex-col gap-6">
                            <div className="text-center py-4">
                                <h3 className="text-xl font-semibold text-gray-700 mb-2">Generating recommendations...</h3>
                                <p className="text-gray-500">Real-time recommendations will appear as they are generated...</p>
                            </div>
                            
                            {/* Pre-created Cards Grid */}
                            <div className="max-h-[60vh] overflow-y-auto">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {streamingCards.map((card) => (
                                        <div key={card.id} className="bg-gray-50 border border-gray-200 rounded-lg p-6 relative flex flex-col min-h-[300px]">
                                            {/* Skeleton or Content */}
                                            {card.content ? (
                                                <>
                                                    {/* Add Trip Button */}
                                                    <button
                                                        onClick={() => {
                                                            const title = extractTripTitle(card.content, card.id);
                                                            handleAddTrip(title, card.content, card.id);
                                                        }}
                                                        disabled={addingTripId === card.id || !card.content.trim()}
                                                        className="absolute top-4 right-4 px-3 py-1 bg-green-100 text-green-700 rounded-full hover:bg-green-200 disabled:bg-gray-200 disabled:text-gray-500 transition-colors text-sm font-medium z-10"
                                                    >
                                                        {addingTripId === card.id ? 'Opening...' : '+ Add Trip'}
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
                                                            {card.content}
                                                        </ReactMarkdown>
                                                    </div>
                                                </>
                                            ) : (
                                                /* Skeleton Loading */
                                                <div className="animate-pulse">
                                                    <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
                                                    <div className="h-3 bg-gray-300 rounded w-1/2 mb-3"></div>
                                                    <div className="space-y-2 mb-4">
                                                        <div className="h-3 bg-gray-300 rounded"></div>
                                                        <div className="h-3 bg-gray-300 rounded w-5/6"></div>
                                                        <div className="h-3 bg-gray-300 rounded w-4/6"></div>
                                                    </div>
                                                    <div className="h-3 bg-gray-300 rounded w-2/3 mb-3"></div>
                                                    <div className="space-y-2">
                                                        <div className="h-3 bg-gray-300 rounded w-3/4"></div>
                                                        <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Completed Streaming Results */}
                    {!isLoading && streamingCards.length > 0 && (
                        <div className="flex flex-col gap-6">
                            {/* Recommendations Display */}
                            <div className="max-h-[60vh] overflow-y-auto">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {streamingCards.map((card) => (
                                        <div key={card.id} className="bg-gray-50 border border-gray-200 rounded-lg p-6 relative flex flex-col">
                                            {/* Add Trip Button */}
                                            <button
                                                onClick={() => {
                                                    const title = extractTripTitle(card.content, card.id);
                                                    handleAddTrip(title, card.content, card.id);
                                                }}
                                                disabled={addingTripId === card.id || !card.content.trim()}
                                                className="absolute top-4 right-4 px-3 py-1 bg-green-100 text-green-700 rounded-full hover:bg-green-200 disabled:bg-gray-200 disabled:text-gray-500 transition-colors text-sm font-medium z-10"
                                            >
                                                {addingTripId === card.id ? 'Opening...' : '+ Add Trip'}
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
                                                    {card.content}
                                                </ReactMarkdown>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Form */}
                    {!isLoading && !streamingContent && streamingCards.length === 0 && (
                        <div className="flex flex-col gap-4" ref={tripRecommendationFormRef}>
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
                            
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="block text-xs text-gray-600 mb-1">Start Date</label>
                                        <DatePicker
                                            value={form.startDate ? dayjs(form.startDate) : null}
                                            onChange={(value) => {
                                                if (value && 'format' in value) {
                                                    handleInputChange('startDate', value.format('YYYY-MM-DD'));
                                                } else {
                                                    handleInputChange('startDate', '');
                                                }
                                            }}
                                            slotProps={{
                                                textField: {
                                                    placeholder: 'Select start date',
                                                    className: 'w-full',
                                                    size: 'small',
                                                    sx: {
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: '6px',
                                                            border: '1px solid #d1d5db',
                                                            '&:hover': {
                                                                borderColor: '#3b82f6',
                                                            },
                                                            '&.Mui-focused': {
                                                                borderColor: '#3b82f6',
                                                                boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.1)',
                                                            },
                                                        },
                                                        '& .MuiOutlinedInput-input': {
                                                            padding: '8px 12px',
                                                            fontSize: '14px',
                                                        },
                                                    },
                                                },
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-600 mb-1">End Date</label>
                                        <DatePicker
                                            value={form.endDate ? dayjs(form.endDate) : null}
                                            onChange={(value) => {
                                                if (value && 'format' in value) {
                                                    handleInputChange('endDate', value.format('YYYY-MM-DD'));
                                                } else {
                                                    handleInputChange('endDate', '');
                                                }
                                            }}
                                            slotProps={{
                                                textField: {
                                                    placeholder: 'Select end date',
                                                    className: 'w-full',
                                                    size: 'small',
                                                    sx: {
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: '6px',
                                                            border: '1px solid #d1d5db',
                                                            '&:hover': {
                                                                borderColor: '#3b82f6',
                                                            },
                                                            '&.Mui-focused': {
                                                                borderColor: '#3b82f6',
                                                                boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.1)',
                                                            },
                                                        },
                                                        '& .MuiOutlinedInput-input': {
                                                            padding: '8px 12px',
                                                            fontSize: '14px',
                                                        },
                                                    },
                                                },
                                            }}
                                        />
                                    </div>
                                </div>
                            </LocalizationProvider>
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
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}