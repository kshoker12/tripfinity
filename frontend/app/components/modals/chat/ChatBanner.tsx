import React from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectChatName, selectPinnedChat } from '~/store/selectors/chatSelectors';
import { togglePinnedChat } from '~/store/slices/chatSlice';

export default function ChatBanner() {
	const chatName = useAppSelector(selectChatName);
	const dispatch = useAppDispatch();
	const pinnedChat = useAppSelector(selectPinnedChat);
	const trip = useAppSelector(selectTrip);

	return (
		<div className="flex flex-row justify-between items-center w-full control-shadow bg-[#0070bb] p-3 ">
			<span className="text-lg text-white font-semibold">{trip !== null ? trip.name + ' Trip' : chatName}</span>
			<div className="flex-row-center space-x-2">
				<button
					className=""
					onClick={() => {
						dispatch(togglePinnedChat());
					}}
				>
					<i className={`fas fa-map-pin ${pinnedChat ? 'text-blue-900' : 'text-white'} font-bold text-2xl hover:text-blue-300 ease-in-out duration-300`} />
				</button>
				{/* <button className="" onClick={() => {}}>
					<i className="fas fa-gear text-2xl font-bold text-white hover:text-blue-300 ease-in-out duration-300" />
				</button> */}
			</div>
		</div>
	);
}
