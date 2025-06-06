import React, { useEffect, useRef } from 'react';
import { useAppSelector } from '~/store/hooks';
import { selectMessages, selectPinnedChat } from '~/store/selectors/chatSelectors';
import Message from './Message';
import { formatMessageTimestamp } from '~/utils/helpers';
import DeletedMessage from './DeletedMessage';
import { SendableTypes } from '~/types/chatTypes';
import PollMessage from './PollMessage';

export default function ChatMessages() {
	const messages = useAppSelector(selectMessages);
	const containerRef = useRef<HTMLDivElement>(null);
	const pinnedChat = useAppSelector(selectPinnedChat);

	useEffect(() => {
		const c = containerRef.current;
		if (c) {
			c.scrollTop = c.scrollHeight;
		}
	}, [messages]);

	return (
		<div ref={containerRef} className=" bg-[#F9F9F9] relative flex-1 flex-grow flex flex-col overflow-y-auto items-center w-full hide-scrollbar">
			<div className="flex flex-col items-center space-y-4 p-3 w-full ">
				{pinnedChat
					? messages
							.filter((message) => message.pinned)
							.map((message, index) => {
								if (message.active) {
									if (message.type === SendableTypes.MESSAGE) {
										return <Message message={message} index={index} />;
									} else {
										return <PollMessage message={message} index={index} />;
									}
								} else {
									return <DeletedMessage message={message} index={index} />;
								}
							})
					: messages.map((message, index) => {
							if (message.active) {
								if (message.type === SendableTypes.MESSAGE) {
									return <Message message={message} index={index} />;
								} else {
									return <PollMessage message={message} index={index} />;
								}
							} else {
								return <DeletedMessage message={message} index={index} />;
							}
					  })}
			</div>
		</div>
	);
}
