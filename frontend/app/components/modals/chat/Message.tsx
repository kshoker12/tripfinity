import React, { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectUsers } from '~/store/selectors/appSelectors';
import { Reactions, type Sendable, type MessageReaction } from '~/types/chatTypes';
import { formatMessageTimestamp } from '~/utils/helpers';
import MessageDialog from './MessageDialog';
import { deleteMessage, reactToMessage, togglePinMessage } from '~/store/slices/chatSlice';
import TextAvatar from '../../TextAvatar';

export default function Message({ message, index }: { message: Sendable; index: number }) {
	const activeUser = useAppSelector(selectActiveUser);
	const users = useAppSelector(selectUsers);
	const [openOptions, setOpenOptions] = useState(false);
	const dispatch = useAppDispatch();

	const messageUser = useMemo(() => users.find((user) => user._id === message.senderId), [users, message.senderId]);

	const activeUserReaction = useMemo(() => message.reactions.find((reaction) => reaction.userId === activeUser), [message.reactions, activeUser]);

	const isMine = message.senderId === activeUser;
	const avatarText = `${messageUser?.firstName.charAt(0)}${messageUser?.lastName.charAt(0)}`;
	const alignSelf = isMine ? 'self-end' : 'self-start';

	const reactionCounts = useMemo<Record<string, number>>(() => {
		return message.reactions.reduce<Record<string, number>>((counts, { reaction }) => {
			counts[reaction] = (counts[reaction] || 0) + 1;
			return counts;
		}, {});
	}, [message.reactions]);

	return (
		<>
			<MessageDialog open={openOptions} setOpen={setOpenOptions}>
				<div className="relative mx-auto w-80 space-y-6 bg-white bg-opacity-80 backdrop-blur-sm rounded-2xl shadow-xl p-6">
					<div
						className={`
              w-full px-4 py-2
              ${isMine ? 'bg-blue-600 text-white' : 'bg-white text-gray-800'}
              bg-opacity-90 backdrop-blur-sm
              rounded-2xl control-shadow
            `}
					>
						<span className="whitespace-pre-wrap break-words">{message.text}</span>
						<div className={`text-xs mt-1 ${isMine ? 'text-blue-200' : 'text-gray-400'}`}>{formatMessageTimestamp(message.time)}</div>
					</div>

					<div className="flex justify-center gap-4">
						{[Reactions.LIKE, Reactions.LOVE, Reactions.DISLIKE].map((r) => {
							const isActive = message.reactions.find((rx) => rx.userId === activeUser)?.reaction === r;
							return (
								<button
									key={r}
									onClick={() => {
										const reactionObj: MessageReaction = { userId: activeUser, reaction: r };
										dispatch(reactToMessage({ messageId: index, reaction: reactionObj }));
										setOpenOptions(false);
									}}
									className={`
                    flex items-center justify-center
                    w-12 h-12 rounded-full transition control-shadow
                    ${isActive ? 'bg-blue-600 text-white ' : 'bg-gray-100 text-gray-700 hover:bg-blue-600 hover:text-white'}
                  `}
								>
									<i className={`fas ${r} text-xl`} />
								</button>
							);
						})}
					</div>

					<div className="flex flex-col gap-3">
						<button
							onClick={() => {
								dispatch(togglePinMessage(index));
								setOpenOptions(false);
							}}
							className={`
                w-full py-2 rounded-full transition
                ${message.pinned ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-blue-600 border border-blue-600 hover:bg-blue-600 hover:text-white'}
              `}
						>
							{message.pinned ? 'Unpin Message' : 'Pin Message'}
						</button>
						{isMine && (
							<button
								onClick={() => {
									dispatch(deleteMessage(index));
									setOpenOptions(false);
								}}
								className="w-full py-2 rounded-full bg-red-600 text-white shadow-lg hover:bg-red-700 transition"
							>
								Delete Message
							</button>
						)}
					</div>
				</div>
			</MessageDialog>

			<div className={`flex flex-row items-start ${isMine ? 'self-end flex-row-reverse space-x-reverse' : 'self-start'} space-x-3`}>
				<TextAvatar text={avatarText} color="bg-blue-100" additionalStyling="" />
				<div className="flex flex-col">
					<button
						onClick={() => setOpenOptions(true)}
						className={`
						relative
						w-full px-4 py-2
						${isMine ? 'bg-blue-600 text-white' : 'bg-white text-gray-800'}
						bg-opacity-90 backdrop-blur-sm
						rounded-2xl control-shadow
						ease-in-out duration-300
						text-left
						chat-message
						max-w-64 flex flex-col justify-center items-start
						`}
					>
						{message.pinned && <i className="fas fa-map-pin absolute top-0 right-1"></i>}
						<span className="whitespace-pre-wrap">{message.text}</span>
						<div className={`text-xs mt-1 ${isMine ? 'text-blue-200' : 'text-gray-400'}`}>{formatMessageTimestamp(message.time)}</div>
					</button>
					{Object.entries(reactionCounts).length > 0 && (
						<div className={`${alignSelf} flex items-center space-x-1 mt-1`}>
							{Object.entries(reactionCounts).map(([reaction, count]) => (
								<div key={reaction} className="flex items-center justify-center bg-gray-200 rounded-full px-1.5 py-0.5">
									<i className={`fas ${reaction} text-xs text-gray-700`} />
									{count > 1 && <span className="ml-1 text-xs text-gray-700">{count}</span>}
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</>
	);
}
