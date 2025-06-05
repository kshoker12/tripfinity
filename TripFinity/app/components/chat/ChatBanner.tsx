import React from 'react';
import { useAppSelector } from '~/store/hooks';
import { selectChatName } from '~/store/selectors/chatSelectors';

export default function ChatBanner() {
	const chatName = useAppSelector(selectChatName);

	return (
		<div className="flex flex-row justify-between items-center w-full border-b bg-[#00385d] p-2 ">
			<span className="text-sm text-white font-thin">{chatName}</span>
			<div className="flex-row-center space-x-2">
				<button className="" onClick={() => {}}>
					<i className="fas fa-map-pin text-md text-white hover:text-blue-300 ease-in-out duration-300" />
				</button>
				<button className="" onClick={() => {}}>
					<i className="fas fa-gear text-md text-white hover:text-blue-300 ease-in-out duration-300" />
				</button>
			</div>
		</div>
	);
}
