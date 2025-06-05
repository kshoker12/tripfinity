import React, { useState } from 'react';
import ReactTextareaAutosize from 'react-textarea-autosize';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser } from '~/store/selectors/appSelectors';
import { sendMessage } from '~/store/slices/chatSlice';
import { SendableTypes } from '~/types/chatTypes';

export default function ChatControls() {
	const [message, setMessage] = useState('');
	const activeUser = useAppSelector(selectActiveUser);
	const dispatch = useAppDispatch();

	return (
		<div className="flex flex-row justify-between items-end bg-[#F9F9F9] w-full p-2 border-t-2 border-[#E0D8D8]">
			<div className="flex flex-row items-end justify-center space-x-2">
				<button className="" onClick={() => {}}>
					<i className="fas fa-paperclip text-lg text-black -rotate-45 hover:text-blue-300 ease-in-out duration-300" />
				</button>
				<ReactTextareaAutosize
					placeholder="Write Message Here"
					className="outline-none bg-transparent focus:outline-none ring-0 focus:ring-0 appearance-none w-56 hide-scrollbar p-0.5"
					value={message}
					minRows={1}
					maxRows={4}
					onChange={(e) => setMessage(e.target.value)}
				/>
				<button
					className="hover:opacity-50 ease-in-out duration-300"
					onClick={() => {
						dispatch(
							sendMessage({
								text: message,
								senderId: activeUser,
								type: SendableTypes.MESSAGE,
								active: true,
								pinned: false,
								time: new Date().toISOString(),
							})
						);
						setMessage('');
					}}
				>
					<img src="/send.svg" alt="" className="w-6 h-6 rotate-90" />
				</button>
			</div>
			<button className="">
				<i className="fas fa-ellipsis text-xl text-blue-700 hover:text-blue-300 ease-in-out duration-300 -rotate-90"></i>
			</button>
		</div>
	);
}
