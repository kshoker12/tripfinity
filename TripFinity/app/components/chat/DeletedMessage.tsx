import React, { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectUsers } from '~/store/selectors/appSelectors';
import { Reactions, type Sendable, type MessageReaction } from '~/types/chatTypes';
import { formatMessageTimestamp } from '~/utils/helpers';

export default function DeletedMessage({ message, index }: { message: Sendable; index: number }) {
	const activeUser = useAppSelector(selectActiveUser);
	const users = useAppSelector(selectUsers);
	const messageUser = useMemo(() => users.find((user) => user.id === message.senderId), [message]);

	return (
		<>
			<div className={`flex flex-row items-start ${activeUser === message.senderId ? 'self-end flex-row-reverse space-x-reverse' : 'self-start'} space-x-3 `}>
				<button className="flex-row-center p-2 rounded-full border-[1px] border-[#E0D8D8] bg-blue-100  ">
					<span>{`${messageUser?.firstname.substring(0, 1)}${messageUser?.lastname.substring(0, 1)}`}</span>
				</button>
                <div className="flex justify-center">
                    <div className="bg-gray-100 text-gray-500 italic px-4 py-2 rounded-lg max-w-xs text-center">
                        {/* 1) Icon + text */}
                        <div className="flex items-center justify-center space-x-1">
                        <i className="fas fa-trash-alt text-sm" />
                        <span>Message deleted</span>
                        </div>
                        {/* 2) Timestamp below in smaller, lighter text */}
                        <div className="text-xs text-gray-400 mt-1">{formatMessageTimestamp(message.time)}</div>
                    </div>
                </div>
			</div>
		</>
	);
}