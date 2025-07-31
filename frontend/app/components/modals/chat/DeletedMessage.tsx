import { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { Reactions, type Sendable } from '~/types/chatTypes';
import { formatMessageTimestamp } from '~/utils/helpers';
import TextAvatar from '../../shared/TextAvatar';
import { selectUserProfile } from '~/store/selectors/userSelector';

export default function DeletedMessage({ message, index }: { message: Sendable; index: number }) {
	const activeUserId = useAppSelector(selectUserProfile)!._id;
	const { members: users } = useAppSelector(selectTrip)!;
	const messageUser = useMemo(() => users.find((user) => user._id === message.user_id), [message]);
	const isMine = activeUserId === message.user_id;

	return (
		<div className={`flex items-start ${isMine ? 'self-end flex-row-reverse space-x-reverse' : 'self-start'} space-x-3`}>
			<div className="relative avatar-tooltip-group">
				<TextAvatar 
					text={`${messageUser?.firstName.charAt(0)}${messageUser?.lastName.charAt(0)}`} 
					color="bg-gradient-to-r from-gray-400 to-gray-500"
					additionalStyle="w-8 h-8 text-xs text-white font-medium opacity-50"
				/>
				{/* Tooltip */}
				<div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 avatar-tooltip-group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
					{messageUser?.firstName} {messageUser?.lastName}
					<div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
				</div>
			</div>
			<div className="flex justify-center max-w-[70%]">
				<div className="bg-gray-100/80 backdrop-blur-sm text-gray-500 rounded-2xl italic px-4 py-3 text-center border border-gray-200/60 shadow-sm">
					{/* Icon + text */}
					<div className="flex items-center justify-center space-x-2">
						<i className="fas fa-trash-alt text-sm opacity-60" />
						<span className="text-sm font-medium">Message deleted</span>
					</div>
					{/* Timestamp below in smaller, lighter text */}
					<div className="text-xs text-gray-400 mt-2">{formatMessageTimestamp(message.time)}</div>
				</div>
			</div>
		</div>
	);
}
