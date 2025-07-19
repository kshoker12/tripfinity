import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectChatName, selectPinnedChat } from '~/store/selectors/chatSelectors';
import { togglePinnedChat } from '~/store/slices/chatSlice';

export default function ChatBanner() {
	const chatName = useAppSelector(selectChatName);
	const dispatch = useAppDispatch();
	const pinnedChat = useAppSelector(selectPinnedChat);
	const trip = useAppSelector(selectTrip);

	return (
		<button
			className={`rounded-full ${pinnedChat ? 'bg-blue-700' : 'bg-gray-200'} w-10 h-10 self-end mx-4 mb-1 mt-2 hover:bg-gray-300 ease-in-out duration-300 transition-all`}
			onClick={() => {
				dispatch(togglePinnedChat());
			}}
		>
			<i className={`fas fa-map-pin ${pinnedChat ? 'text-white' : 'text-gray-400'} font-bold text-2xl transition-all ease-in-out duration-300`} />
		</button>
	);
}
