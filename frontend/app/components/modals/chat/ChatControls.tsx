// ChatControls.tsx
import React, { useMemo, useState } from 'react';
import ReactTextareaAutosize from 'react-textarea-autosize';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectPinnedChat } from '~/store/selectors/chatSelectors';
import { createSendable, sendMessage } from '~/store/slices/chatSlice';
import { SendableTypes } from '~/types/chatTypes';
import PollDialog from './PollDialog';
import { selectUserProfile } from '~/store/selectors/userSelector';

export default function ChatControls() {
	const [message, setMessage] = useState('');
	const activeUserId = useAppSelector(selectUserProfile)!._id;
	const pinnedChat = useAppSelector(selectPinnedChat);
	const dispatch = useAppDispatch();
	const [openPoll, setOpenPoll] = useState(false);
	const trip = useAppSelector(selectTrip)!;

	const handleSend = () => {
		if (!message.trim()) return;
		dispatch(
			createSendable({
				text: message,
				user_id: activeUserId,
				trip_id: trip._id,
				type: SendableTypes.MESSAGE,
				active: true,
				pinned: pinnedChat,
				time: new Date().toISOString(),
			})
		);
		setMessage('');
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	return (
		<div className="flex shrink-0 w-full items-end bg-white/80 backdrop-blur-sm p-4 border-t border-gray-100 space-x-3">
			{/* message input */}
			<ReactTextareaAutosize
				placeholder="Type a message..."
				value={message}
				minRows={1}
				maxRows={4}
				onChange={(e) => setMessage(e.target.value)}
				onKeyDown={handleKeyDown}
				className={`w-full
						bg-gray-50
						border border-gray-200
						rounded-2xl
						py-[0.6rem] px-4
						resize-none
						focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
						hide-scrollbar
						text-sm
						placeholder:whitespace-nowrap placeholder-gray-400
						placeholder-shown:max-h-11
						transition-all duration-200`}
			/>

			{/* send button */}
			<button
				onClick={handleSend}
				disabled={!message.trim()}
				className="
					flex shrink-0 items-center justify-center
					w-10 h-10
					bg-gradient-to-r from-sage to-emerald-700 text-white
					rounded-full shadow-lg hover:shadow-xl
					disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-lg
					transition-all duration-200 ease-in-out
					transform hover:scale-105 disabled:transform-none
				"
			>
				<i className="fas fa-paper-plane text-sm" />
			</button>

			{/* poll menu */}
			<div className="relative">
				<button
					onClick={() => setOpenPoll(true)}
					className="
						flex items-center justify-center
						w-10 h-10
						bg-gray-100 text-gray-600
						rounded-full shadow-sm hover:shadow-md
						hover:bg-gray-200 hover:text-gray-700
						transition-all duration-200 ease-in-out
						transform hover:scale-105
					"
					title="Create a poll"
				>
					<i className="fas fa-poll text-sm" />
				</button>
				<PollDialog open={openPoll} setOpen={setOpenPoll} />
			</div>
		</div>
	);
}
