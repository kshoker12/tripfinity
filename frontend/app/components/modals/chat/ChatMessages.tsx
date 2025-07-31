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
	const lastMessageCountRef = useRef(0);

	// Only auto-scroll when new messages are actually added
	useEffect(() => {
		const c = containerRef.current;
		if (!c) return;

		const currentMessageCount = messages.length;
		const previousMessageCount = lastMessageCountRef.current;
		
		// Only scroll if new messages were added (not just re-renders)
		if (currentMessageCount > previousMessageCount) {
			c.scrollTop = c.scrollHeight;
		}
		
		// Update the ref to track the current count
		lastMessageCountRef.current = currentMessageCount;
	}, [messages.length]); // Only depend on messages.length, not the entire messages array

	// filter helper
	const toRender = pinnedChat ? messages.filter((m) => m.pinned) : messages;

	return (
		<div
			ref={containerRef}
			className="
				w-full
				overflow-y-auto
				hide-scrollbar
				flex-1
				min-h-0
				p-4
				space-y-3
				bg-gradient-to-b from-gray-50/50 to-white/50
			"
		>
			{toRender.length === 0 ? (
				<div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-2">
					<i className="fas fa-comments text-3xl opacity-50" />
					<p className="text-sm font-medium">No messages yet</p>
					<p className="text-xs">Start the conversation!</p>
				</div>
			) : (
				toRender.map((message, idx) => {
					if (!message.active) {
						return <DeletedMessage key={idx} message={message} index={idx} />;
					}
					return message.type === SendableTypes.MESSAGE ? 
						<Message key={idx} message={message} index={idx} /> : 
						<PollMessage key={idx} message={message} index={idx} />;
				})
			)}
		</div>	
	);
}
