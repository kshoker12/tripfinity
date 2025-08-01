// PollMessage.tsx
import React, { useMemo, useState, useLayoutEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { votePoll } from '~/store/slices/chatSlice';
import { formatMessageTimestamp } from '~/utils/helpers';
import type { Sendable, Poll, PollOption } from '~/types/chatTypes';
import TextAvatar from '../../shared/TextAvatar';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { motion } from 'motion/react';

interface PollMessageProps {
	message: Sendable;
	index: number;
}

export default function PollMessage({ message, index }: PollMessageProps) {
	const dispatch = useAppDispatch();
	const { members: users } = useAppSelector(selectTrip)!;
	const activeUserId = useAppSelector(selectUserProfile)!._id;

	// Type‐narrow to Poll
	const poll = message as Poll;
	if (poll.type !== 'poll') return null;

	const messageUser = useMemo(() => users.find((u) => u._id === poll.user_id), [users, poll.user_id]);
	const isMine = poll.user_id === activeUserId;
	const avatarText = `${messageUser?.firstName.charAt(0) || ''}${messageUser?.lastName.charAt(0) || ''}`;
	const timestampColor = isMine ? 'text-white/80' : 'text-gray-400';

	const bubbleRef = useRef<HTMLDivElement>(null);
	const [fixedWidth, setFixedWidth] = useState<number | null>(null);

	useLayoutEffect(() => {
		if (bubbleRef.current && fixedWidth === null) {
			setFixedWidth(bubbleRef.current.offsetWidth);
		}
	}, [fixedWidth]);

	const optionVoteCounts = useMemo<number[]>(() => {
		return poll.options.map((opt) => opt.votes.length);
	}, [poll.options]);

	const totalVotes = optionVoteCounts.reduce((sum, count) => sum + count, 0);

	const handleVote = (optionIdx: number) => {
		dispatch(votePoll({ pollId: poll._id, userId: activeUserId, optionIndex: optionIdx }));
	};

	return (
		<motion.div className={`flex items-start
			${isMine ? 'self-end flex-row-reverse space-x-reverse' : 'self-start'} space-x-3`}
			initial={{ opacity: 0, scale: 0.9 }}
			animate={{ opacity: 1, scale: 1 }}
			exit={{ opacity: 0, scale: 0.9 }}
			layout='position'
		>
			<div className="relative avatar-tooltip-group">
				<TextAvatar 
					text={avatarText} 
					color={isMine ? "bg-gradient-to-br from-sage to-emerald-700" : "bg-gradient-to-r from-gray-300 to-gray-400"}
					additionalStyle="w-8 h-8 text-xs text-white font-medium"
					textColor={isMine ? 'text-white' : 'text-gray-700'}
				/>
				{/* Tooltip */}
				<div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 avatar-tooltip-group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
					{messageUser?.firstName} {messageUser?.lastName}
					<div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
				</div>
			</div>

			<div className="flex flex-col max-w-[70%]">
				<div
					ref={bubbleRef}
					style={fixedWidth ? { width: fixedWidth } : undefined}
					className={`
						relative
						w-full px-4 py-3
						${isMine 
							? 'bg-gradient-to-br from-sage to-emerald-700 text-white shadow-md' 
							: 'bg-white/90 backdrop-blur-sm text-gray-800 shadow-sm border border-gray-100/60'
						}
						rounded-2xl
						text-left
						chat-message
						min-w-48
						flex-column justify-center items-start
						hover:shadow-md transition-all ease-in-out duration-200
					`}
				>
					<div className="text-sm font-semibold mb-3">{poll.text}</div>

					<div className="space-y-2 w-full">
						{poll.options.map((opt: PollOption, idx: number) => {
							const votedHere = opt.votes.includes(activeUserId);
							const voteCount = optionVoteCounts[idx];
							const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
							
							return (
								<button
									key={idx}
									onClick={() => handleVote(idx)}
									className={`
										relative
										flex items-center justify-between
										w-full
										px-3 py-2
										rounded-xl
										transition-all duration-200
										${votedHere 
											? isMine 
												? 'bg-white/20 text-white border border-white/30' 
												: 'bg-sage/20 text-sage-800 border border-sage/200'
											: isMine
												? 'bg-white/10 text-white border border-white/20 hover:bg-white/20'
												: 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
										}
									`}
								>
									<span className="whitespace-pre-wrap text-sm font-medium">{opt.name}</span>
									<div className="flex items-center space-x-2">
										{votedHere && (
											<i className="fas fa-check text-xs" />
										)}
										<span className="text-sm font-semibold min-w-[2rem] text-right">
											{voteCount}
										</span>
									</div>
									{/* Progress bar */}
									<div className="absolute bottom-0 left-0 h-1 bg-white/20 rounded-b-xl overflow-hidden">
										<div 
											className={`h-full transition-all duration-500 ${
												isMine ? 'bg-white/40' : 'bg-sage/60'
											}`}
											style={{ width: `${percentage}%` }}
										/>
									</div>
								</button>
							);
						})}
					</div>
					
					<div className={`flex gap-1 text-xs mt-3 ${timestampColor}`}>
						{formatMessageTimestamp(message.time)}
						{totalVotes > 0 && (
							<span>• {totalVotes} vote{totalVotes !== 1 ? 's' : ''}</span>
						)}
					</div>
				</div>
			</div>
		</motion.div>
	);
}
