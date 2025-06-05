import React from 'react';
import { useAppSelector } from '~/store/hooks';
import { selectMessages } from '~/store/selectors/chatSelectors';
import Message from './Message';

export default function ChatMessages() {
	const messages = useAppSelector(selectMessages);

	return (
		<div className="bg-[#F9F9F9] flex-1 flex-grow flex flex-col overflow-y-scroll items-center w-full ">
			<div className="flex flex-col items-center space-y-4 p-3 w-full">
				{messages.map((message, index) => (
					<Message message={message} index={index} />
				))}
			</div>
		</div>
	);
}
