import React, { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectUsers } from '~/store/selectors/appSelectors';
import { Reactions, type Sendable, type MessageReaction } from '~/types/chatTypes';
import { formatMessageTimestamp } from '~/utils/helpers';
import TextAvatar from '../../shared/TextAvatar';

export default function DeletedMessage({ message, index }: { message: Sendable; index: number }) {
	const activeUser = useAppSelector(selectActiveUser);
	const users = useAppSelector(selectUsers);
	const messageUser = useMemo(() => users.find((user) => user._id === message.user_id), [message]);

	return (
		<>
			<div className={`flex items-start ${activeUser === message.user_id ? 'self-end flex-row-reverse space-x-reverse' : 'self-start'} space-x-3 `}>
				<TextAvatar text={`${messageUser?.firstName.charAt(0)}${messageUser?.lastName.charAt(0)}`} color="bg-blue-100" />
				<button className="flex justify-center">
					<div className="bg-opacity-90 backdrop-blur-sm bg-gray-100 text-gray-500 control-shadow rounded-2xl italic px-4 py-2 max-w-xs text-center">
						{/* 1) Icon + text */}
						<div className="flex items-center justify-center space-x-1">
							<i className="fas fa-trash-alt text-sm" />
							<span>Message deleted</span>
						</div>
						{/* 2) Timestamp below in smaller, lighter text */}
						<div className="text-xs text-gray-400 mt-1">{formatMessageTimestamp(message.time)}</div>
					</div>
				</button>
			</div>
		</>
	);
}
