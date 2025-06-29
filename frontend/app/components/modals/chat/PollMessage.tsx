// PollMessage.tsx
import React, { useMemo, useState, useLayoutEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectUsers } from '~/store/selectors/appSelectors';
import { votePoll } from '~/store/slices/chatSlice';
import { formatMessageTimestamp } from '~/utils/helpers';
import type { Sendable, Poll, PollOption } from '~/types/chatTypes';
import TextAvatar from '../../TextAvatar';

interface PollMessageProps {
	message: Sendable;
	index: number;
}

export default function PollMessage({ message, index }: PollMessageProps) {
	const dispatch = useAppDispatch();
	const activeUser = useAppSelector(selectActiveUser);
	const users = useAppSelector(selectUsers);

	// Type‐narrow to Poll
	const poll = message as Poll;
	if (poll.type !== 'poll') return null;

	const messageUser = useMemo(() => users.find((u) => u._id === poll.senderId), [users, poll.senderId]);
	const isMine = poll.senderId === activeUser;
	const avatarText = `${messageUser?.firstName.charAt(0) || ''}${messageUser?.lastName.charAt(0) || ''}`;
	const timestampColor = isMine ? 'text-gray-200' : 'text-gray-400';
	const alignSelf = isMine ? 'self-end' : 'self-start';

	const bubbleRef = useRef<HTMLDivElement>(null);
	const [fixedWidth, setFixedWidth] = useState<number | null>(null);

	useLayoutEffect(() => {
		if (bubbleRef.current && fixedWidth === null) {
			setFixedWidth(bubbleRef.current.offsetWidth);
		}
	}, [fixedWidth]);

	const optionVoteCounts = useMemo<number[]>(() => {
		return poll.options.map((opt) => opt.votes.size);
	}, [poll.options]);

	const handleVote = (optionIdx: number) => {
		dispatch(votePoll({ pollIndex: index, userId: activeUser, option: optionIdx }));
	};

	return (
		<div className={`flex flex-row items-start ${isMine ? 'self-end flex-row-reverse space-x-reverse' : 'self-start'} space-x-3`}>
			<TextAvatar text={avatarText} color="bg-blue-100" additionalStyling="" />

			<div className="flex flex-col">
				<div
					ref={bubbleRef}
					style={fixedWidth ? { width: fixedWidth } : undefined}
					className={`
						relative
						w-full px-4 py-2
						${isMine ? 'bg-blue-600 text-white' : 'bg-white text-gray-800'}
						bg-opacity-90 backdrop-blur-sm
						rounded-2xl control-shadow
						ease-in-out duration-300
						text-left
						chat-message
						min-w-40
						max-w-64 flex flex-col justify-center items-start
						`}
				>
					<div className="text-base font-medium">{poll.text}</div>

					<div className="flex flex-col space-y-2 w-full">
						{poll.options.map((opt: PollOption, idx: number) => {
							const votedHere = opt.votes.has(activeUser);
							return (
								<button
									key={idx}
									onClick={() => handleVote(idx)}
									className={`
                    flex items-center justify-between
                    w-full
                    px-3 py-2
                    rounded-lg
                    ${votedHere ? 'bg-blue-700 text-white border-blue-700' : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-100'}
                    ease-in-out duration-200
                  `}
								>
									<span className="whitespace-pre-wrap chat-message">{opt.name}</span>
									<span className="ml-2 text-sm font-semibold w-10">{optionVoteCounts[idx]}</span>
								</button>
							);
						})}
					</div>
					<div className={`text-xs mt-1 ${isMine ? 'text-blue-200' : 'text-gray-400'}`}>{formatMessageTimestamp(message.time)}</div>
				</div>
			</div>
		</div>
	);
}
