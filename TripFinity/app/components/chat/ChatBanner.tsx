import React from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectChatName, selectPinnedChat } from '~/store/selectors/chatSelectors';
import { togglePinnedChat } from '~/store/slices/chatSlice';

export default function ChatBanner() {
	const chatName = useAppSelector(selectChatName);
	const dispatch = useAppDispatch();
	const pinnedChat = useAppSelector(selectPinnedChat);

	return (
		<div className="flex flex-row justify-between items-center w-full border-b bg-[#00385d] p-3 ">
			<span className="text-sm text-white font-thin">{chatName}</span>
			<div className="flex-row-center space-x-2">
				<button
					className=""
					onClick={() => {
						dispatch(togglePinnedChat());
					}}
				>
					<i className={`fas fa-map-pin ${pinnedChat ? 'text-blue-300' : 'text-white'} text-xl hover:text-blue-300 ease-in-out duration-300`} />
				</button>
				<button className="" onClick={() => {}}>
					<i className="fas fa-gear text-xl text-white hover:text-blue-300 ease-in-out duration-300" />
				</button>
			</div>
		</div>
	);
}
