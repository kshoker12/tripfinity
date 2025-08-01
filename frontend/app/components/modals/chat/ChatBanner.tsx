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
			className={`flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 ease-in-out ${
				pinnedChat 
					? 'bg-white/20 text-white shadow-lg hover:bg-white/30' 
					: 'bg-white/10 text-white/80 hover:bg-white/20 hover:text-white'
			}`}
			onClick={() => {
				dispatch(togglePinnedChat());
				// TODO: scroll to bottom
			}}
			title={pinnedChat ? "Show all messages" : "Show pinned messages only"}
		>
			<i className={`fas fa-map-pin text-sm transition-all duration-200 ${pinnedChat ? 'animate-pulse' : ''}`} />
		</button>
	);
}
