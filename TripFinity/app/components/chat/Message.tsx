import React, { useMemo } from 'react';
import { useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectUsers } from '~/store/selectors/appSelectors';
import type { Sendable } from '~/types/chatTypes';

export default function Message({ message, index }: { message: Sendable; index: number }) {
	const activeUser = useAppSelector(selectActiveUser);
	const users = useAppSelector(selectUsers);

	const messageUser = useMemo(() => users.find((user) => user.id === message.senderId), [message]);

	return (
		<div className={`flex flex-row items-center ${activeUser === message.senderId ? 'self-end flex-row-reverse' : 'self-start'} space-x-3`}>
			<button className="flex-row-center p-2 rounded-full border-[1px] border-[#E0D8D8] bg-blue-100">
				<span>{`${messageUser?.firstname.substring(0, 1)} ${messageUser?.lastname.substring(0, 1)}`}</span>
			</button>
			<span className="p-2 bg-[#DBE6E6] border-[1px] border-[#E0D8D8] text-center rounded-lg">{message.text}</span>
		</div>
	);
}
