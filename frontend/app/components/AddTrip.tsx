import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { searchUsers } from '~/api/users';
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

export type AddTripModalProps = {
	onClose: () => void;
	onSubmit: () => void;
	newTrip: TemplateTrip;
	setNewTrip: ReactSetter<TemplateTrip>;
	isSubmitting?: boolean;
};

export function AddTripModal({
	onClose,
	onSubmit,
	newTrip,
	setNewTrip,
	isSubmitting = false,
}: AddTripModalProps) {
	const userProfile = useAppSelector(selectUserProfile)!;

	const [memberInput, setMemberInput] = useState('');
	const [suggestions, setSuggestions] = useState<User[]>([]);
	const [errors, setErrors] = useState({ name: '', dates: '' });
	const addTripRef = useRef<HTMLDivElement>(null);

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
		if (addTripRef.current && addTripRef.current.contains(target)) {
			return;
		}
		
		// Close the modal
		onClose();
	}, [onClose]);

	useEffect(() => {
		document.addEventListener('mousedown', handleOutsideClick);
		return () => {
			document.removeEventListener('mousedown', handleOutsideClick);
		};
	}, [handleOutsideClick]);

	// Helper function to validate date range
	const validateDateRange = useCallback((startDate: string, endDate: string) => {
		if (!startDate || !endDate) return 'Both start and end dates are required';
		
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

	useEffect(() => {
		const delayDebounce = setTimeout(() => {
			if (memberInput.trim()) {
				searchUsers(memberInput.trim())
					.then(setSuggestions)
					.catch((err) => console.error('Search failed', err));
			} else {
				setSuggestions([]);
			}
		}, 300);
		return () => clearTimeout(delayDebounce);
	}, [memberInput]);

	const addMember = (user: User) => {
		if (!newTrip.members.some((m) => m._id === user._id)) {
			setNewTrip({
				...newTrip,
				members: [...newTrip.members, user],
			});
		}
		setMemberInput('');
		setSuggestions([]);
	};

	const removeMember = (userId: string) => {
		setNewTrip({
			...newTrip,
			members: newTrip.members.filter((m) => m._id !== userId),
		});
	};

	const validateForm = () => {
		const newErrors = { name: '', dates: '' };
		
		if (!newTrip.name.trim()) {
			newErrors.name = 'Trip name is required';
		}
		
		const dateError = validateDateRange(newTrip.startDate, newTrip.endDate);
		if (dateError) {
			newErrors.dates = dateError;
		}
		
		setErrors(newErrors);
		return !newErrors.name && !newErrors.dates;
	};

	const handleSubmit = () => {
		if (validateForm() && !isSubmitting) {
			onSubmit();
		}
	};

	return (
		<AnimatePresence>
			<motion.div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center"
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				exit={{ opacity: 0 }}
			>
				<motion.div ref={addTripRef} className="bg-white rounded-3xl p-6 w-full max-w-md control-shadow"
					initial={{ scale: 0.95, opacity: 0 }}
					animate={{ scale: 1, opacity: 1 }}
					exit={{ scale: 0.95, opacity: 0 }}
					transition={{ type: 'spring', duration: 0.4 }}
				>
					<div className="flex justify-between items-center mb-4">
						<h2 className="text-2xl font-bold">Add a New Trip</h2>
						<button 
							onClick={onClose}
							className="text-gray-500 hover:text-gray-700 text-2xl"
						>
							×
						</button>
					</div>
					<div className="flex flex-col gap-4">
						<input type="text" placeholder="Trip Name" value={newTrip.name}
							onChange={(e) => {
								setNewTrip({ ...newTrip, name: e.target.value });
								if (errors.name) setErrors({ ...errors, name: '' });
							}}
							className="border rounded-md p-2"
						/>
						
						<LocalizationProvider dateAdapter={AdapterDayjs}>
							<div className="grid grid-cols-2 gap-2">
								<div>
									<label className="block text-xs text-gray-600 mb-1">Start Date</label>
									<DatePicker
										value={newTrip.startDate ? dayjs(newTrip.startDate) : null}
										onChange={(value) => {
											if (value && 'format' in value) {
												setNewTrip({ ...newTrip, startDate: value.format('YYYY-MM-DD') });
											} else {
												setNewTrip({ ...newTrip, startDate: '' });
											}
											if (errors.dates) setErrors({ ...errors, dates: '' });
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
										value={newTrip.endDate ? dayjs(newTrip.endDate) : null}
										onChange={(value) => {
											if (value && 'format' in value) {
												setNewTrip({ ...newTrip, endDate: value.format('YYYY-MM-DD') });
											} else {
												setNewTrip({ ...newTrip, endDate: '' });
											}
											if (errors.dates) setErrors({ ...errors, dates: '' });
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
						
						<textarea placeholder="Description" value={newTrip.description}
							onChange={(e) => setNewTrip({ ...newTrip, description: e.target.value })}
							className="border rounded-md p-2"
						/>

						<div className="border rounded-md p-2">
							<label className="block font-semibold mb-1">Add Members (name search)</label>
							<input
								type="text"
								value={memberInput}
								onChange={(e) => setMemberInput(e.target.value)}
								className="w-full border rounded-md p-2 mb-2"
								placeholder="Search by first or last name"
							/>

							{suggestions.length > 0 && (
								<ul className="bg-white border rounded-md shadow max-h-40 overflow-y-auto">
									{suggestions.map((user) => (
										<li key={user._id}
											onClick={() => addMember(user)}
											className="flex-row space-x-1 px-3 py-2 hover:bg-gray-100 cursor-pointer"
										>
											<span>{`${user.firstName} ${user.lastName}`}</span>
											<span>{`(@${user.username})`}</span>
										</li>
									))}
								</ul>
							)}

							<div className="mt-2 flex flex-wrap gap-2">
								{newTrip.members.map((member) => (
									<span key={member._id} className="bg-gray-200 px-3 py-1 rounded-full flex items-center gap-2">
										{`${member.firstName} ${member.lastName}`}
										{member._id !== userProfile._id && (
											<button onClick={() => removeMember(member._id)}
												className="text-red-500 hover:text-red-700">
												✗
											</button>
										)}
									</span>
								))}
							</div>
						</div>
					</div>

					{/* Error messages */}
					{errors.name && (
						<p className="text-red-500 text-sm mt-2">{errors.name}</p>
					)}
					{errors.dates && (
						<p className="text-red-500 text-sm mt-2">{errors.dates}</p>
					)}

					<div className="flex justify-end mt-6">
						<button 
							className={`px-4 py-2 rounded-2xl transition ${
								isSubmitting 
									? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
									: 'bg-green-100 text-green-800 hover:bg-green-200'
							}`}
							onClick={handleSubmit}
							disabled={isSubmitting}
						>
							{isSubmitting ? 'Creating Trip...' : 'Add Trip'}
						</button>
					</div>
				</motion.div>
			</motion.div>
		</AnimatePresence>
	);
}