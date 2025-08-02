import { useEffect, useState, useMemo, useRef } from 'react';
import TextField from '@mui/material/TextField';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { initItineraryDays } from '~/store/slices/itinerariesSlice';
import type { Trip } from '~/types/appTypes';
import type { User } from '~/types/userTypes';
import { searchUsers } from '~/api/users';                // <-- import API fn
import { editTripDetails } from '~/store/slices/appSlice';
import { useOutsideClick } from '~/utils/hooks';
import { Settings } from 'lucide-react';

export default function TripSetupModal({ close }: { close: () => void }) {
    const dispatch = useAppDispatch();
    const trip = useAppSelector(selectTrip)!;
    const { members: allUsers } = trip;

    const [name, setName] = useState('');
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [description, setDescription] = useState('');
    const [membersObj, setMembersObj] = useState<User[]>([...allUsers]);
    const tripSetupRef = useRef<HTMLDivElement>(null);
    const addMemberRef = useRef<HTMLDivElement>(null);
    const startDateRef = useRef<HTMLInputElement>(null);
    const endDateRef = useRef<HTMLInputElement>(null);

    // UI state
    const [deleteMode, setDeleteMode] = useState(false);
    const [selectedForDelete, setSelectedForDelete] = useState<string[]>([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [addFilter, setAddFilter] = useState('');        // what user types
    const [suggestions, setSuggestions] = useState<User[]>([]);
    const [isSearching, setIsSearching] = useState(false); // loading state for search
    const [hasSearched, setHasSearched] = useState(false); // track if search has been performed

    // initialize from trip
    useEffect(() => {
        if (trip) {
            setName(trip.name);
            // Parse dates as local dates to avoid timezone issues
            setStartDate(new Date(trip.startDate + 'T00:00:00'));
            setEndDate(new Date(trip.endDate + 'T00:00:00'));
            setDescription(trip.description ?? '');
            setMembersObj(trip.members);
        }
    }, [trip]);

    // debounce the searchUsers call
    useEffect(() => {
        const timer = setTimeout(() => {
            if (addFilter.trim()) {
                setIsSearching(true);
                setHasSearched(false); // Reset search status
                searchUsers(addFilter.trim())
                    .then(setSuggestions)
                    .catch((err) => console.error('Search failed', err))
                    .finally(() => {
                        setIsSearching(false);
                        setHasSearched(true); // Mark that search is complete
                    });
            } else {
                setSuggestions([]);
                setIsSearching(false);
                setHasSearched(false); // Reset when input is cleared
            }
        }, 500); // Increased debounce delay to 500ms
        return () => clearTimeout(timer);
    }, [addFilter]);
  
    const handleStartDateChange = (date: Date | null) => {
        setStartDate(date);
        if (date && endDate && date > endDate) setEndDate(date);
    };
    const handleEndDateChange = (date: Date | null) => {
        setEndDate(date);
        if (startDate && date && date < startDate) setStartDate(date);
    };

    const handleCheckboxChange = (userId: string) => {
        setSelectedForDelete((prev) =>
            prev.includes(userId)
                ? prev.filter((id) => id !== userId)
                : [...prev, userId]
        );
    };

    const handleDeleteConfirm = () => {
        setMembersObj((prev) => prev.filter((member) => !selectedForDelete.includes(member._id)));
        setSelectedForDelete([]);
        setDeleteMode(false);
    };

    const isDisabled = !name.trim() || !startDate || !endDate;

    const handleSubmit = () => {
        if (!trip || !startDate || !endDate) return;
        const updated: Trip = {
            _id: trip._id,
            name: name.trim(),
            startDate: startDate.toISOString().slice(0, 10),
            endDate: endDate.toISOString().slice(0, 10),
            description,
            members: membersObj,
            photo: null
        };
        dispatch(initItineraryDays(updated));
        dispatch(editTripDetails(updated));
        close();
    };
    
    return (
        <>
            {/* blur background when modal open */}
            <div
                ref={tripSetupRef}
                className={`${showAddModal ? 'filter blur-sm' : ''
                    } flex-column h-full bg-white`}
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-sage to-emerald-700 text-white p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white/20 rounded-full flex items-center justify-center">
                                <Settings size={16} className="sm:w-5 sm:h-5 text-white/90" />
                            </div>
                            <div>
                                <h2 className="text-xl sm:text-2xl font-bold text-white">
                                    Trip Details
                                </h2>
                                <p className="text-white/80 text-xs sm:text-sm mt-1">
                                    Set up your travel details
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <form
                    onSubmit={(e) => e.preventDefault()}
                    className="flex-1 overflow-y-auto"
                >
                    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
                        {/* location */}
                        <div className="space-y-2">
                            <label
                                htmlFor="location"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Where are you going?
                            </label>
                            <input
                                id="location"
                                placeholder="e.g., Tokyo, Japan"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-3 sm:px-4 py-2 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#5a8f7b] focus:ring-2 focus:ring-[#c3e2c2] transition-colors text-sm sm:text-base"
                            />
                        </div>

                        {/* dates */}
                        <LocalizationProvider  dateAdapter={AdapterDateFns}>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                <div className="space-y-2">
                                    <label
                                        htmlFor="startDate"
                                        className="block text-sm font-medium text-gray-700"
                                    >
                                        Start Date
                                    </label>
                                    <DatePicker
                                        ref={startDateRef}
                                        value={startDate}
                                        onChange={handleStartDateChange}
                                        maxDate={endDate || undefined}
                                        enableAccessibleFieldDOMStructure={false}
                                        slots={{
                                            textField: (params) => (
                                                <TextField
                                                    {...params}
                                                    placeholder="YYYY-MM-DD"
                                                    fullWidth
                                                    size="small"
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: '0.5rem',
                                                            backgroundColor: '#fff',
                                                            '& fieldset': { borderColor: 'rgba(229,231,235,1)' },
                                                            '&:hover fieldset': {
                                                                borderColor: 'rgba(229,231,235,1)',
                                                            },
                                                            '&.Mui-focused fieldset': {
                                                                borderColor: '#5a8f7b',
                                                            },
                                                        },
                                                        '& .MuiInputBase-input': {
                                                            padding: '0.75rem 1rem',
                                                            fontSize: '0.875rem',
                                                        },
                                                    }}
                                                />
                                            ),
                                        }}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label
                                        htmlFor="endDate"
                                        className="block text-sm font-medium text-gray-700"
                                    >
                                        End Date
                                    </label>
                                    <DatePicker
                                        ref={endDateRef}
                                        value={endDate}
                                        onChange={handleEndDateChange}
                                        minDate={startDate || undefined}
                                        enableAccessibleFieldDOMStructure={false}
                                        slots={{
                                            textField: (params) => (
                                                <TextField
                                                    {...params}
                                                    placeholder="YYYY-MM-DD"
                                                    fullWidth
                                                    size="small"
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: '0.5rem',
                                                            backgroundColor: '#fff',
                                                            '& fieldset': {
                                                                borderColor: 'rgba(229,231,235,1)',
                                                            },
                                                            '&:hover fieldset': {
                                                                borderColor: 'rgba(229,231,235,1)',
                                                            },
                                                            '&.Mui-focused fieldset': {
                                                                borderColor: '#5a8f7b',
                                                            },
                                                        },
                                                        '& .MuiInputBase-input': {
                                                            padding: '0.75rem 1rem',
                                                            fontSize: '0.875rem',
                                                        },
                                                    }}
                                                />
                                            ),
                                        }}
                                    />
                                </div>
                            </div>
                        </LocalizationProvider>

                        {/* description */}
                        <div className="space-y-2">
                            <label
                                htmlFor="description"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Trip Description (Optional)
                            </label>
                            <textarea
                                id="description"
                                rows={3}
                                placeholder="Add some notes about your trip..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full px-3 sm:px-4 py-2 rounded-lg border border-gray-200 placeholder-gray-400 focus:outline-none focus:border-sage focus:ring-2 focus:ring-light-sage transition-colors text-sm sm:text-base"
                            />
                        </div>

                        {/* members list */}
                        <div className="space-y-2">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
                                <label className="block text-sm font-medium text-gray-700">
                                    Trip Members {membersObj.length > 0 && `(${membersObj.length})`}
                                </label>
                                <div className="flex gap-2">
                                    {!deleteMode ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => setShowAddModal(true)}
                                                className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg bg-[#c3e2c2] text-[#2f4f4f] hover:bg-[#b2d8b2] transition-all duration-200 font-medium"
                                            >
                                                + Add Member
                                            </button>
                                            {membersObj.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteMode(true)}
                                                    className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 transition-all duration-200 font-medium"
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                onClick={handleDeleteConfirm}
                                                disabled={selectedForDelete.length === 0}
                                                className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300 disabled:cursor-not-allowed transition-all duration-200 font-medium"
                                            >
                                                Confirm ({selectedForDelete.length})
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setDeleteMode(false);
                                                    setSelectedForDelete([]);
                                                }}
                                                className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200 transition-all duration-200 font-medium"
                                            >
                                                Cancel
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                            
                            {membersObj.length > 0 ? (
                                <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                                    <ul className="divide-y divide-gray-200">
                                        {membersObj.map((m) => (
                                            <li
                                                key={m._id}
                                                className={`flex justify-between items-center px-3 sm:px-4 py-3 hover:bg-gray-100 transition-colors duration-150 ${deleteMode ? 'cursor-pointer' : ''}`}
                                                onClick={() => deleteMode && handleCheckboxChange(m._id)}
                                            >
                                                <div className="flex items-center gap-3">
                                                    {deleteMode && (
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedForDelete.includes(m._id)}
                                                            onChange={() => handleCheckboxChange(m._id)}
                                                            className="w-4 h-4 text-[#5a8f7b] bg-gray-100 border-gray-300 rounded focus:ring-[#5a8f7b] focus:ring-2"
                                                            onClick={(e) => e.stopPropagation()}
                                                        />
                                                    )}
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-8 h-8 bg-gradient-to-br from-[#5a8f7b] to-[#4a7b69] rounded-full flex items-center justify-center text-white text-sm font-medium">
                                                            {m.firstName[0]}{m.lastName[0]}
                                                        </div>
                                                        <div>
                                                            <span className="text-sm sm:text-base font-medium text-gray-900 break-words">
                                                                {m.firstName} {m.lastName}
                                                            </span>
                                                            <div className="text-xs sm:text-sm text-gray-500">
                                                                @{m.username}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ) : (
                                <div className="text-center py-6 bg-gray-50 rounded-lg border border-gray-200 border-dashed">
                                    <div className="text-gray-400 text-sm">
                                        No members added yet
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setShowAddModal(true)}
                                        className="mt-2 text-[#5a8f7b] hover:text-[#4a7b69] text-sm font-medium underline underline-offset-2"
                                    >
                                        Add your first member
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </form>

                {/* submit */}
                <div className="border-t border-gray-100 p-4 sm:p-6">
                    <button
                        type="button"
                        disabled={isDisabled}
                        onClick={handleSubmit}
                        className="w-full disabled:bg-light-sage bg-[#5a8f7b] hover:bg-[#4a7b69] text-white py-2.5 sm:py-3 px-3 sm:px-4 rounded-full transition-colors duration-200 text-sm sm:text-base"
                    >
                        {trip ? 'Save' : 'Create Trip'}
                    </button>
                </div>
            </div>

            {/* Add Member Modal */}
            {showAddModal && (
                <div ref={addMemberRef} className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-white opacity-40 backdrop-blur-sm" onClick={() => {
                        setShowAddModal(false);
                        setAddFilter('');
                        setSuggestions([]);
                        setIsSearching(false);
                        setHasSearched(false);
                    }} />
                    <div className="relative bg-white p-4 sm:p-6 rounded-xl shadow-xl w-full max-w-md z-60 border border-gray-200">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Add Member</h3>
                            <button
                                onClick={() => {
                                    setShowAddModal(false);
                                    setAddFilter('');
                                    setSuggestions([]);
                                    setIsSearching(false);
                                    setHasSearched(false);
                                }}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* filter input */}
                        <div className="mb-4">
                            <input
                                type="text"
                                placeholder="Search by username..."
                                value={addFilter}
                                onChange={(e) => setAddFilter(e.target.value)}
                                className="w-full px-3 sm:px-4 py-2 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#5a8f7b] focus:ring-2 focus:ring-[#c3e2c2] transition-colors text-sm sm:text-base"
                                autoFocus
                            />
                        </div>

                        <div className="max-h-60 overflow-y-auto">
                            {isSearching ? (
                                <div className="text-center py-6 text-gray-500 text-sm">
                                    <div className="inline-flex items-center space-x-2">
                                        <div className="w-4 h-4 border-2 border-gray-300 border-t-[#5a8f7b] rounded-full animate-spin"></div>
                                        <span>Searching users...</span>
                                    </div>
                                </div>
                            ) : suggestions.length > 0 ? (
                                <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                                    <ul className="divide-y divide-gray-200">
                                        {suggestions
                                            .filter((u) => !membersObj.find((memberObj) => memberObj._id === u._id))
                                            .map((user) => (
                                                <li
                                                    key={user._id}
                                                    className="flex justify-between items-center px-3 sm:px-4 py-3 hover:bg-gray-100 transition-colors duration-150"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 bg-gradient-to-br from-[#5a8f7b] to-[#4a7b69] rounded-full flex items-center justify-center text-white text-sm font-medium">
                                                            {user.firstName[0]}{user.lastName[0]}
                                                        </div>
                                                        <div>
                                                            <span className="text-sm sm:text-base font-medium text-gray-900 break-words">
                                                                {user.firstName} {user.lastName}
                                                            </span>
                                                            <div className="text-xs sm:text-sm text-gray-500">
                                                                @{user.username}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <button                                        onClick={() => {
                                            setMembersObj((prev) => [...prev, user]);
                                            setShowAddModal(false);
                                            setAddFilter('');
                                            setSuggestions([]);
                                            setIsSearching(false);
                                            setHasSearched(false);
                                        }}
                                                        className="px-3 py-1.5 text-xs sm:text-sm rounded-lg bg-[#c3e2c2] text-[#2f4f4f] hover:bg-[#b2d8b2] transition-all duration-200 font-medium flex-shrink-0"
                                                    >
                                                        Add
                                                    </button>
                                                </li>
                                            ))}
                                    </ul>
                                </div>
                            ) : hasSearched && addFilter.trim() ? (
                                <div className="text-center py-6 text-gray-500 text-sm">
                                    No users found matching "{addFilter}"
                                </div>
                            ) : addFilter.trim() ? null : (
                                <div className="text-center py-6 text-gray-500 text-sm">
                                    Start typing to search for users
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2 mt-6">
                            <button
                                onClick={() => {
                                    setShowAddModal(false);
                                    setAddFilter('');
                                    setSuggestions([]);
                                    setIsSearching(false);
                                    setHasSearched(false);
                                }}
                                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg py-2.5 transition-colors duration-200 text-sm sm:text-base font-medium"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}