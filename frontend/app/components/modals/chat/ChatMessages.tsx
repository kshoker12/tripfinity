// ChatMessages.tsx
import React, { useEffect, useRef } from 'react';
import { useAppSelector } from '~/store/hooks';
import { selectMessages, selectPinnedChat } from '~/store/selectors/chatSelectors';
import Message from './Message';
import DeletedMessage from './DeletedMessage';
import PollMessage from './PollMessage';
import { SendableTypes } from '~/types/chatTypes';

export default function ChatMessages() {
	const messages = useAppSelector(selectMessages);
	const pinnedChat = useAppSelector(selectPinnedChat);
	const containerRef = useRef<HTMLDivElement>(null);

	// auto-scroll to bottom on new messages
	useEffect(() => {
		const c = containerRef.current;
		if (c) c.scrollTop = c.scrollHeight;
	}, [messages]);

	// filter helper
	const toRender = pinnedChat ? messages.filter((m) => m.pinned) : messages;

	return (
		<div
			ref={containerRef}
			className="
        w-full
		min-h-[36rem]
		max-h-[36rem]
        overflow-y-auto
        hide-scrollbar
		flex-1
        bg-white bg-opacity-50 backdrop-blur-sm
        p-6
        space-y-6
      "
		>
			<div className="flex-column space-y-4 w-full">
				{toRender.map((message, idx) => {
					if (!message.active) {
						return <DeletedMessage key={idx} message={message} index={idx} />;
					}
					return message.type === SendableTypes.MESSAGE ? <Message key={idx} message={message} index={idx} /> : <PollMessage key={idx} message={message} index={idx} />;
				})}
			</div>
		</div>
	);
}
