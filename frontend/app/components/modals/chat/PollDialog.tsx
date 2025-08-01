// PollDialog.tsx
import React, { useState, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectPinnedChat } from '~/store/selectors/chatSelectors';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { createSendable, sendMessage } from '~/store/slices/chatSlice';
import { SendableTypes, type Poll, type PollOption } from '~/types/chatTypes';
import { useOutsideClick } from '~/utils/hooks';

export default function PollDialog({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
	const dispatch = useAppDispatch();
	const activeUserId = useAppSelector(selectUserProfile)!._id;
	const trip = useAppSelector(selectTrip)!;
	const pinnedChat = useAppSelector(selectPinnedChat);
	
	const dialogRef = useRef<HTMLDivElement>(null);
	useOutsideClick(() => setOpen(false), [dialogRef]);

	// Local state for question and options
	const [question, setQuestion] = useState('');
	const [options, setOptions] = useState<PollOption[]>([
		{ name: '', votes: [] },
		{ name: '', votes: [] },
	]);

	// Add a new blank option (up to, say, 5)
	const addOption = () => {
		if (options.length < 5) {
			setOptions((prev) => [...prev, { name: '', votes: [] }]);
		}
	};

	// Remove an option by index (keep at least 2)
	const removeOption = (idx: number) => {
		if (options.length > 2) {
			setOptions((prev) => prev.filter((_, i) => i !== idx));
		}
	};

	// Update the option's text
	const updateOptionText = (idx: number, text: string) => {
		setOptions((prev) => prev.map((opt, i) => (i === idx ? { ...opt, name: text } : opt)));
	};

	// Create and dispatch a Poll
	const createPoll = () => {
		// Filter out any empty option names
		const filteredOptions: PollOption[] = options.map((opt) => ({ ...opt, votes: [] })).filter((opt) => opt.name.trim() !== '');

		if (question.trim() === '' || filteredOptions.length < 2) {
			return;
		}
		/** @TODO fix options */
		dispatch(
			createSendable({
				time: new Date().toISOString(),
				user_id: activeUserId,
				trip_id: trip?._id,
				text: question.trim(),
				type: SendableTypes.POLL,
				active: true,
				pinned: pinnedChat,
				options: filteredOptions,
				votedUsers: [],
			})
		);
		// Reset local state
		setQuestion('');
		setOptions([
			{ name: '', votes: [] },
			{ name: '', votes: [] },
		]);
		setOpen(false);
	};

	const cancel = () => {
		setOpen(false);
	};

	if (!open) return null;

	return (
		<div ref={dialogRef} className="absolute bottom-full mb-3 right-0 bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl border border-gray-100 p-6 w-80 z-50">
			{/* Header */}
			<div className="flex items-center space-x-3 mb-4">
				<div className="w-8 h-8 bg-gradient-to-r from-sage to-emerald-700 rounded-full flex items-center justify-center">
					<i className="fas fa-poll text-white text-sm" />
				</div>
				<h3 className="text-lg font-semibold text-gray-900">Create a Poll</h3>
			</div>

			{/* Question Input */}
			<div className="space-y-2 mb-4">
				<label className="text-sm font-medium text-gray-700">Question</label>
				<input
					type="text"
					value={question}
					onChange={(e) => setQuestion(e.target.value)}
					className="
						w-full border border-gray-200 rounded-xl px-4 py-3
						focus:outline-none focus:ring-2 focus:ring-sage focus:border-transparent
						placeholder-gray-400 text-sm
						transition-all duration-200
					"
					placeholder="Enter your poll question"
				/>
			</div>

			{/* Options List */}
			<div className="space-y-3 mb-4">
				<label className="text-sm font-medium text-gray-700">Options</label>
				{options.map((opt, idx) => (
					<div key={idx} className="flex items-center space-x-2">
						<input
							type="text"
							value={opt.name}
							onChange={(e) => updateOptionText(idx, e.target.value)}
							className="
								flex-1 border border-gray-200 rounded-xl px-4 py-2
								focus:outline-none focus:ring-2 focus:ring-sage focus:border-transparent
								placeholder-gray-400 text-sm
								transition-all duration-200
							"
							placeholder={`Option ${idx + 1}`}
						/>
						{options.length > 2 && (
							<button 
								onClick={() => removeOption(idx)} 
								className="
									w-8 h-8 flex items-center justify-center
									text-red-500 hover:text-red-700 hover:bg-red-50
									rounded-full transition-all duration-200
									focus:outline-none
								" 
								aria-label="Remove option"
							>
								<i className="fas fa-times text-sm" />
							</button>
						)}
					</div>
				))}

				{/* Add Option Button */}
				{options.length < 5 && (
					<button
						onClick={addOption}
						className="
							flex items-center justify-center w-full
							text-sage/80 hover:text-sage hover:bg-sage/20
							text-sm font-medium py-2 rounded-xl
							transition-all duration-200
							focus:outline-none
						"
					>
						<i className="fas fa-plus mr-2"></i> Add Option
					</button>
				)}
			</div>

			{/* Action Buttons */}
			<div className="flex justify-end space-x-3">
				<button
					onClick={cancel}
					className="
						px-4 py-2 rounded-xl
						border border-gray-200 text-gray-600
						hover:bg-gray-50 hover:border-gray-300
						transition-all duration-200
						focus:outline-none text-sm font-medium
					"
				>
					Cancel
				</button>
				<button
					onClick={createPoll}
					className="
						px-4 py-2 rounded-xl
						bg-gradient-to-r from-sage to-emerald-700 text-white
						hover:shadow-lg hover:scale-105
						transition-all duration-200
						focus:outline-none
						disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
						text-sm font-medium
					"
					disabled={question.trim() === '' || options.filter((o) => o.name.trim() !== '').length < 2}
				>
					Create Poll
				</button>
			</div>
		</div>
	);
}
