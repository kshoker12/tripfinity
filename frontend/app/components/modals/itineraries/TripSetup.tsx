import { useEffect, useState } from 'react';
import TextField from '@mui/material/TextField';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { initItineraryDays } from '~/store/slices/itinerariesSlice';
import { socketManager } from '~/lib/socket';
import type { Trip } from '~/types/appTypes';

export default function TripSetupModal({ setOpen }: { setOpen: (val: boolean) => void }) {
	const dispatch = useAppDispatch();
	const trip = useAppSelector(selectTrip);

	const [name, setName] = useState('');
	const [startDate, setStartDate] = useState<Date | null>(null);
	const [endDate, setEndDate] = useState<Date | null>(null);
	const [description, setDescription] = useState('');

	useEffect(() => {
		if (trip !== null) {
			setName(trip.name);
			setStartDate(new Date(trip.startDate));
			setEndDate(new Date(trip.endDate));
			setDescription(trip.description ?? '');
		}
	}, []);

	const handleStartDateChange = (date: Date | null) => {
		setStartDate(date);
		if (date && endDate && date > endDate) {
			setEndDate(date);
		}
	};
	const handleEndDateChange = (date: Date | null) => {
		setEndDate(date);
		if (startDate && date && date < startDate) {
			setStartDate(date);
		}
	};

	const isDisabled = !name.trim() || !startDate || !endDate;

	const handleSubmit = () => {
		if (!startDate || !endDate) return;
		const newTrip: Trip = {
			_id: trip!._id ?? '1',
			name: name.trim(),
			startDate: startDate.toISOString().slice(0, 10),
			endDate: endDate.toISOString().slice(0, 10),
			description,
			members: trip!.members,
		};
		dispatch(initItineraryDays(newTrip));
		socketManager.emit('trip:updateDetails', newTrip);
		setOpen(false);
	};

	return (
		<div className="flex-column h-full bg-white">
			<div className="bg-white border-b border-gray-100 p-6">
				<h2 className="text-2xl font-semibold text-gray-900">Plan Your Trip</h2>
				<p className="text-sm text-gray-500 mt-1">Set up your travel details</p>
			</div>

			<form onSubmit={(e) => e.preventDefault()} className="flex-1 overflow-y-auto">
				<div className="p-6 space-y-6">
					<div className="space-y-2">
						<label htmlFor="location" className="block text-sm font-medium text-gray-700">
							Where are you going?
						</label>
						<input
							type="text"
							id="location"
							placeholder="e.g., Tokyo, Japan"
							value={name}
							onChange={(e) => setName(e.target.value)}
							className="w-full px-4 py-2 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#5a8f7b] focus:ring-2 focus:ring-[#c3e2c2] transition-colors"
						/>
					</div>

					<LocalizationProvider dateAdapter={AdapterDateFns}>
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<label htmlFor="startDate" className="block text-sm font-medium text-gray-700">
									Start Date
								</label>
								<DatePicker
									className="w-full px-4 py-2 rounded-lg focus:outline-none border border-gray-200 focus:border-sage focus:ring-2 focus:ring-light-sage transition-colors"
									value={startDate}
									onChange={handleStartDateChange}
									enableAccessibleFieldDOMStructure={false}
									slots={{
										textField: (params) => (
											<TextField
												{...params}
												id="startDate"
												placeholder="YYYY-MM-DD"
												fullWidth
												variant="outlined"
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
														color: '#111827',
														'&::placeholder': { color: 'rgba(107,114,128,1)' },
													},
												}}
											/>
										),
									}}
									maxDate={endDate || undefined}
								/>
							</div>
							<div className="space-y-2">
								<label htmlFor="endDate" className="block text-sm font-medium text-gray-700">
									End Date
								</label>
								<DatePicker
									className="w-full px-4 py-2 rounded-lg focus:outline-none border border-gray-200 focus:border-sage focus:ring-2 focus:ring-light-sage transition-colors"
									value={endDate}
									onChange={handleEndDateChange}
									enableAccessibleFieldDOMStructure={false}
									slots={{
										textField: (params) => (
											<TextField
												{...params}
												id="endDate"
												placeholder="YYYY-MM-DD"
												fullWidth
												variant="outlined"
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
														color: '#111827',
														'&::placeholder': { color: 'rgba(107,114,128,1)' },
													},
												}}
											/>
										),
									}}
									minDate={startDate || undefined}
								/>
							</div>
						</div>
					</LocalizationProvider>

					<div className="space-y-2">
						<label htmlFor="description" className="block text-sm font-medium text-gray-700">
							Trip Description (Optional)
						</label>
						<textarea
							id="description"
							value={description}
							onChange={(e) => setDescription(e.target.value)}
							rows={3}
							placeholder="Add some notes about your trip..."
							className="w-full px-4 py-2 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:border-sage focus:ring-2 focus:ring-light-sage transition-colors"
						/>
					</div>
				</div>
			</form>

			<div className="border-t border-gray-100 p-6">
				<button type="button" disabled={isDisabled} onClick={handleSubmit} className="w-full disabled:bg-light-sage bg-[#5a8f7b] hover:bg-[#4a7b69] text-white py-3 px-4 rounded-full transition-colors duration-200">
					{trip ? 'Edit Trip' : 'Create Trip'}
				</button>
			</div>
		</div>
	);
}
