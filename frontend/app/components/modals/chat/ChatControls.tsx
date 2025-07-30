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
		<div  className="flex shrink-0 w-full items-end bg-white bg-opacity-80 backdrop-blur-sm p-4 rounded-b-2xl control-shadow  space-x-3 z-30">
			{/* paperclip */}
			{/* <button className="p-2 bg-gray-100 rounded-full control-shadow hover:bg-gray-200 transition">
				<i className="fas fa-paperclip text-lg text-gray-600 -rotate-45" />
			</button> */}

			{/* message input */}
			<div className="grow flex items-end justify-center">
				<ReactTextareaAutosize
					placeholder="Write a message..."
					value={message}
					minRows={1}
					maxRows={4}
					onChange={(e) => setMessage(e.target.value)}
					onKeyDown={handleKeyDown}
					className="
					    w-full
                        bg-gray-100
                        rounded-2xl
                        control-shadow
                        py-2 px-4
                        resize-none
                        focus:outline-none focus:ring-0
                        hide-scrollbar"
				/>
			</div>

			{/* send button */}
			<button
				onClick={handleSend}
				disabled={!message.trim()}
				className="
          p-2
          bg-blue-600 text-white
          rounded-full control-shadow hover:bg-blue-700
          disabled:opacity-50 disabled:cursor-not-allowed
          transition
        "
			>
				<img src="/send.svg" alt="Send" className="w-6 h-6 rotate-90" />
			</button>

			{/* poll menu */}
			<div className="relative">
				<button onClick={() => setOpenPoll(true)} className="p-2 bg-gray-100 rounded-full shadow hover:bg-gray-200 transition">
					<i className="fas fa-ellipsis text-xl text-gray-600 -rotate-90" />
				</button>
				<PollDialog open={openPoll} setOpen={setOpenPoll} />
			</div>
		</div>
	);
}
