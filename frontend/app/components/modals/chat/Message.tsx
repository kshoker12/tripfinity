import { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { Reactions, type Sendable } from '~/types/chatTypes';
import { formatMessageTimestamp } from '~/utils/helpers';
import MessageDialog from './MessageDialog';
import { deleteMessage, reactToMessage, togglePinnedMessage } from '~/store/slices/chatSlice';
import TextAvatar from '../../shared/TextAvatar';
import { selectUserProfile } from '~/store/selectors/userSelector';
import { motion } from 'motion/react';

export default function Message({ message, index }: { message: Sendable; index: number }) {
	const { members: users } = useAppSelector(selectTrip)!;
	const activeUserId = useAppSelector(selectUserProfile)!._id;
	const [openOptions, setOpenOptions] = useState(false);
	const dispatch = useAppDispatch();

	const messageUser = useMemo(() => users.find((user) => user._id === message.user_id), [users, message.user_id]);

	const isMine = message.user_id === activeUserId;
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
				<div className="mx-auto w-80 space-y-6 bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-6 border border-gray-100">
					<div
						className={`
							w-full px-4 py-3
							${isMine ? 'bg-gradient-to-br from-sage to-emerald-700 text-white' : 'bg-white/90 backdrop-blur-sm text-gray-800 border border-gray-100/60'}
							rounded-2xl shadow-sm
						`}
					>
						<span className="whitespace-pre-wrap break-words text-sm">{message.text}</span>
						<div className={`text-xs mt-2 ${isMine ? 'text-blue-100' : 'text-gray-500'}`}>
							{formatMessageTimestamp(message.time)}
						</div>
					</div>

					<div className="flex justify-center gap-3">
						{[Reactions.LOVE, Reactions.LIKE, Reactions.DISLIKE].map((r) => {
							const isActive = message.reactions.find((rx) => rx.user_id === activeUserId)?.reaction === r;
							return (
								<button
									key={r}
									onClick={() => {
										dispatch(reactToMessage({ sendableId: message._id, userId: activeUserId, reaction: r }));
										setOpenOptions(false);
									}}
									className={`
										flex items-center justify-center
										w-12 h-12 rounded-full transition-all duration-200 shadow-sm
										${isActive 
											? 'bg-gradient-to-r from-sage to-emerald-700 text-white shadow-lg' 
											: 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:shadow-md'
										}
									`}
								>
									<i className={`fas ${r} text-lg`} />
								</button>
							);
						})}
					</div>

					<div className="space-y-3">
						<button
							onClick={() => {
								dispatch(togglePinnedMessage(message._id));
								setOpenOptions(false);
							}}
							className={`
								w-full py-3 rounded-xl transition-all duration-200 font-medium
								${message.pinned 
									? 'bg-gradient-to-r from-sage to-emerald-700 text-white shadow-lg' 
									: 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
								}
							`}
						>
							{message.pinned ? 'Unpin Message' : 'Pin Message'}
						</button>
						{isMine && (
							<button
								onClick={() => {
									dispatch(deleteMessage(message._id));
									setOpenOptions(false);
								}}
								className="w-full py-3 rounded-xl bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg hover:shadow-xl transition-all duration-200 font-medium"
							>
								Delete Message
							</button>
						)}
					</div>
				</div>
			</MessageDialog>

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
						color={isMine ? "bg-gradient-to-br from-sage/60 to-emerald-800 text-white" : "bg-gradient-to-r from-gray-300 to-gray-400"}
						additionalStyle="w-8 h-8 text-xs text-white font-medium"
						textColor={isMine ? 'text-white' : 'text-gray-700'}
					/>
					{/* Tooltip */}
					<div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 avatar-tooltip-group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
						{messageUser?.firstName} {messageUser?.lastName}
						<div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
					</div>
				</div>
				<div className="flex-column gap-2 max-w-[70%]">
					<button
						onClick={() => setOpenOptions(true)}
						className={`
							relative flex-column gap-1
							w-full px-[0.9rem] py-2
							${isMine 
								? 'bg-gradient-to-br from-sage to-emerald-600 text-white shadow-md' 
								: 'bg-white/90 backdrop-blur-sm text-gray-800 shadow-sm border border-gray-100/60'
							}
							rounded-xl
							text-left
							chat-message
							flex-column justify-center items-start
							hover:shadow-md ease-in-out transition-all duration-200
							group
						`}
					>
						{message.pinned && (
							<div className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center shadow-sm">
								<i className="fas fa-map-pin text-xs text-white" />
							</div>
						)}
						<span className="whitespace-pre-wrap text-sm/[1.15rem] mt-0.5">{message.text}</span>
						<div className={`text-[0.65rem] ${isMine ? 'text-blue-100' : 'text-gray-400'}`}>
							{formatMessageTimestamp(message.time)}
						</div>
					</button>
					{Object.entries(reactionCounts).length > 0 && (
						<div className={`${alignSelf} flex items-center gap-1`}>
							{Object.entries(reactionCounts).map(([reaction, count]) => (
								<div key={reaction} className="flex items-center justify-center
									px-2 py-1 bg-white/80 rounded-full shadow-sm border border-gray-100
									backdrop-blur-sm"
								>
									<i className={`fas ${reaction} text-xs text-gray-600`} />
									{count > 1 && (
										<span className="ml-1 text-xs text-gray-600 font-medium">{count}</span>
									)}
								</div>
							))}
						</div>
					)}
				</div>
			</motion.div>
		</>
	);
}
