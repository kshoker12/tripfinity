import React, { useEffect, useState } from 'react';
import TextField from '@mui/material/TextField';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip, selectUsers } from '~/store/selectors/appSelectors';
import { initItineraryDays } from '~/store/slices/itinerariesSlice';
import { socketManager } from '~/lib/socket';
import type { Trip, User } from '~/types/appTypes';
import { editTripDetailsViaSocket } from '~/store/slices/appSlice';

export default function TripSetupModal({
  setOpen,
}: {
  setOpen: (val: boolean) => void;
}) {
  const dispatch = useAppDispatch();
  const trip = useAppSelector(selectTrip);
  const allUsers = useAppSelector(selectUsers);

  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [description, setDescription] = useState('');
  const [members, setMembers] = useState<string[]>([]);

  // Add/Delete UI state
  const [deleteMode, setDeleteMode] = useState(false);
  const [selectedForDelete, setSelectedForDelete] = useState<string[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);

  // New filter state for the Add Member modal
  const [addFilter, setAddFilter] = useState('');

  useEffect(() => {
    if (trip) {
      setName(trip.name);
      setStartDate(new Date(trip.startDate));
      setEndDate(new Date(trip.endDate));
      setDescription(trip.description ?? '');
      setMembers(trip.members ?? []);
    }
  }, [trip]);

  const handleStartDateChange = (date: Date | null) => {
    setStartDate(date);
    if (date && endDate && date > endDate) setEndDate(date);
  };
  const handleEndDateChange = (date: Date | null) => {
    setEndDate(date);
    if (startDate && date && date < startDate) setStartDate(date);
  };

  const handleCheckboxChange = (userId: string) => {
    setSelectedForDelete(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleDeleteConfirm = () => {
    setMembers(prev => prev.filter(id => !selectedForDelete.includes(id)));
    setSelectedForDelete([]);
    setDeleteMode(false);
  };

  const isDisabled = !name.trim() || !startDate || !endDate;

  const handleSubmit = () => {
    if (!startDate || !endDate || !trip) return;
    const newTrip: Trip = {
      _id: trip._id,
      name: name.trim(),
      startDate: startDate.toISOString().slice(0, 10),
      endDate: endDate.toISOString().slice(0, 10),
      description,
      members,
    };
	console.log(newTrip);
    dispatch(initItineraryDays(newTrip));
	dispatch(editTripDetailsViaSocket(newTrip));
	// TODO: call the dispatch - thunk
    setOpen(false);
  };

  // Map member IDs to User objects
  const memberUsers = members
    .map(id => allUsers.find(u => u._id === id))
    .filter((u): u is User => !!u);

  return (
    <>
      {/* Main container gets blurred when modal is open */}
      <div className={`${showAddModal ? 'filter blur-sm' : ''} flex-column h-full bg-white`}>
        {/* Header */}
        <div className="bg-white border-b border-gray-100 p-6">
          <h2 className="text-2xl font-semibold text-gray-900">Plan Your Trip</h2>
          <p className="text-sm text-gray-500 mt-1">Set up your travel details</p>
        </div>

        {/* Form */}
        <form onSubmit={e => e.preventDefault()} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Location */}
            <div className="space-y-2">
              <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                Where are you going?
              </label>
              <input
                type="text"
                id="location"
                placeholder="e.g., Tokyo, Japan"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#5a8f7b] focus:ring-2 focus:ring-[#c3e2c2] transition-colors"
              />
            </div>

            {/* Dates */}
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
                    Start Date
                  </label>
                  <DatePicker
                    value={startDate}
                    onChange={handleStartDateChange}
                    maxDate={endDate || undefined}
                    enableAccessibleFieldDOMStructure={false}
                    slots={{
                      textField: params => (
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
                              '&:hover fieldset': { borderColor: 'rgba(229,231,235,1)' },
                              '&.Mui-focused fieldset': { borderColor: '#5a8f7b' },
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
                  <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
                    End Date
                  </label>
                  <DatePicker
                    value={endDate}
                    onChange={handleEndDateChange}
                    minDate={startDate || undefined}
                    enableAccessibleFieldDOMStructure={false}
                    slots={{
                      textField: params => (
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
                              '&:hover fieldset': { borderColor: 'rgba(229,231,235,1)' },
                              '&.Mui-focused fieldset': { borderColor: '#5a8f7b' },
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

            {/* Description */}
            <div className="space-y-2">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                Trip Description (Optional)
              </label>
              <textarea
                id="description"
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={3}
                placeholder="Add some notes about your trip..."
                className="w-full px-4 py-2 rounded-lg border border-gray-200 placeholder-gray-400 focus:outline-none focus:border-sage focus:ring-2 focus:ring-light-sage transition-colors"
              />
            </div>

            {/* Members */}
            {memberUsers.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-gray-700">Trip Members</label>
                  <div className="flex gap-2">
                    {!deleteMode ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setShowAddModal(true)}
                          className="px-3 py-1 text-sm rounded-2xl bg-[#c3e2c2] text-[#2f4f4f] hover:bg-[#b2d8b2] transition"
                        >
                          Add Member
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteMode(true)}
                          className="px-3 py-1 text-sm rounded-2xl bg-red-100 text-red-700 hover:bg-red-200 transition"
                        >
                          Delete Member
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={handleDeleteConfirm}
                          className="px-3 py-1 text-sm rounded-2xl bg-red-100 text-red-700 hover:bg-red-200 transition"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteMode(false);
                            setSelectedForDelete([]);
                          }}
                          className="px-3 py-1 text-sm rounded-2xl bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <ul className="space-y-1">
                  {memberUsers.map(member => (
                    <li
                      key={member._id}
                      className="flex justify-between items-center px-3 py-1 border rounded bg-gray-50 text-gray-800"
                    >
                      <span>  
                        {member.firstName} {member.lastName}{' '}
                        <span className="text-sm text-gray-500">(@{member.username})</span>
                      </span>
                      {deleteMode && (
                        <input
                          type="checkbox"
                          checked={selectedForDelete.includes(member._id)}
                          onChange={() => handleCheckboxChange(member._id)}
                        />
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </form>

        {/* Submit */}
        <div className="border-t border-gray-100 p-6">
          <button
            type="button"
            disabled={isDisabled}
            onClick={handleSubmit}
            className="w-full disabled:bg-light-sage bg-[#5a8f7b] hover:bg-[#4a7b69] text-white py-3 px-4 rounded-full transition-colors duration-200"
          >
            {trip ? 'Save' : 'Create Trip'}
          </button>
        </div>
      </div>

      {/* Add Member Modal (on top) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* backdrop with blur + semi-transparency */}
          <div className="absolute inset-0 bg-white bg-opacity-40 backdrop-blur-sm" />

          <div className="relative bg-white p-6 rounded-xl shadow-lg w-full max-w-md z-60">
            <h3 className="text-lg font-semibold mb-4">Add Member</h3>

            {/* Username filter input */}
            <input
              type="text"
              placeholder="Type a username to search…"
              value={addFilter}
              onChange={e => setAddFilter(e.target.value)}
              className="w-full border rounded-md p-2 mb-4"
            />

            <ul className="space-y-2 max-h-60 overflow-y-auto">
              {allUsers
                .filter(u => !members.includes(u._id))
                .filter(u =>
                  u.username.toLowerCase().includes(addFilter.toLowerCase())
                )
                .map(user => (
                  <li
                    key={user._id}
                    className="flex justify-between items-center px-4 py-2 border rounded hover:bg-gray-100 cursor-pointer"
                  >
                    <span>
                      {user.username}{' '}
                      <span className="text-sm text-gray-500">(@{user.username})</span>
                    </span>
                    <button
                      onClick={() => {
                        setMembers(prev => [...prev, user._id]);
                        setShowAddModal(false);
                        setAddFilter('');
                      }}
                      className="text-green-600 hover:underline text-sm"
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
              className="mt-4 w-full bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl py-2 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
}