import { useEffect, useState, useMemo } from 'react';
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

export default function TripSetupModal({ close }: { close: () => void }) {
    const dispatch = useAppDispatch();
    const trip = useAppSelector(selectTrip)!;
    const { members: allUsers } = trip;

    const [name, setName] = useState('');
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [description, setDescription] = useState('');
    const [membersObj, setMembersObj] = useState<User[]>([...allUsers]);

    // UI state
    const [deleteMode, setDeleteMode] = useState(false);
    const [selectedForDelete, setSelectedForDelete] = useState<string[]>([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [addFilter, setAddFilter] = useState('');        // what user types
    const [suggestions, setSuggestions] = useState<User[]>([]);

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
                searchUsers(addFilter.trim())
                    .then(setSuggestions)
                    .catch((err) => console.error('Search failed', err));
            } else {
                setSuggestions([]);
            }
        }, 300);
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
                className={`${showAddModal ? 'filter blur-sm' : ''
                    } flex-column h-full bg-white`}
            >
                {/* Header */}
                <div className="bg-white border-b border-gray-100 p-4 sm:p-6">
                    <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">
                        Plan Your Trip
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">
                        Set up your travel details
                    </p>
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
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                <div className="space-y-2">
                                    <label
                                        htmlFor="startDate"
                                        className="block text-sm font-medium text-gray-700"
                                    >
                                        Start Date
                                    </label>
                                    <DatePicker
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
                        {membersObj.length > 0 && (
                            <div className="space-y-2">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Trip Members
                                    </label>
                                    <div className="flex gap-2">
                                        {!deleteMode ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowAddModal(true)}
                                                    className="px-2 sm:px-3 py-1 text-xs sm:text-sm rounded-2xl bg-[#c3e2c2] text-[#2f4f4f] hover:bg-[#b2d8b2] transition"
                                                >
                                                    Add Member
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteMode(true)}
                                                    className="px-2 sm:px-3 py-1 text-xs sm:text-sm rounded-2xl bg-red-100 text-red-700 hover:bg-red-200 transition"
                                                >
                                                    Delete Member
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={handleDeleteConfirm}
                                                    className="px-2 sm:px-3 py-1 text-xs sm:text-sm rounded-2xl bg-red-100 text-red-700 hover:bg-red-200 transition"
                                                >
                                                    Confirm Delete
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setDeleteMode(false);
                                                        setSelectedForDelete([]);
                                                    }}
                                                    className="px-2 sm:px-3 py-1 text-xs sm:text-sm rounded-2xl bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
                                                >
                                                    Cancel
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <ul className="space-y-1">
                                    {membersObj.map((m) => (
                                        <li
                                            key={m._id}
                                            className="flex justify-between items-center px-3 py-2 border rounded bg-gray-50 text-gray-800"
                                        >
                                            <span className="text-sm sm:text-base break-words">
                                                {m.firstName} {m.lastName}{' '}
                                                <span className="text-xs sm:text-sm text-gray-500">
                                                    (@{m.username})
                                                </span>
                                            </span>
                                            {deleteMode && (
                                                <input
                                                    type="checkbox"
                                                    checked={selectedForDelete.includes(m._id)}
                                                    onChange={() => handleCheckboxChange(m._id)}
                                                    className="ml-2 flex-shrink-0"
                                                />
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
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
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-white bg-opacity-40 backdrop-blur-sm" />
                    <div className="relative bg-white p-4 sm:p-6 rounded-xl shadow-lg w-full max-w-md z-60">
                        <h3 className="text-base sm:text-lg font-semibold mb-4">Add Member</h3>

                        {/* filter input */}
                        <input
                            type="text"
                            placeholder="Type a username…"
                            value={addFilter}
                            onChange={(e) => setAddFilter(e.target.value)}
                            className="w-full border rounded-md p-2 mb-4 text-sm sm:text-base"
                        />

                        <ul className="space-y-2 max-h-60 overflow-y-auto">
                            {suggestions
                                .filter((u) => !membersObj.find((memberObj) => memberObj._id === u._id))
                                .map((user) => (
                                    <li
                                        key={user._id}
                                        className="flex justify-between items-center px-3 sm:px-4 py-2 border rounded hover:bg-gray-100 cursor-pointer"
                                    >
                                        <span className="text-sm sm:text-base break-words">
                                            {user.firstName} {user.lastName}{' '}
                                            <span className="text-xs sm:text-sm text-gray-500">
                                                (@{user.username})
                                            </span>
                                        </span>
                                        <button
                                            onClick={() => {
                                                setMembersObj((prev) => [...prev, user]);
                                                setShowAddModal(false);
                                                setAddFilter('');
                                            }}
                                            className="text-green-600 hover:underline text-xs sm:text-sm ml-2 flex-shrink-0"
                                        >
                                            Add
                                        </button>
                                    </li>
                                ))}
                        </ul>

                        <button
                            onClick={() => {
                                setShowAddModal(false);
                                setAddFilter('');
                            }}
                            className="mt-4 w-full bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl py-2 transition text-sm sm:text-base"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}