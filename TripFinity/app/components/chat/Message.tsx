import React, { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectUsers } from '~/store/selectors/appSelectors';
import { Reactions, type Sendable, type MessageReaction } from '~/types/chatTypes';
import { formatMessageTimestamp } from '~/utils/helpers';
import MessageDialog from './MessageDialog';
import { deleteMessage, reactToMessage, togglePinMessage } from '~/store/slices/chatSlice';

export default function Message({ message, index }: { message: Sendable; index: number }) {
  const activeUser = useAppSelector(selectActiveUser);
  const users = useAppSelector(selectUsers);
  const [openOptions, setOpenOptions] = useState(false);
  const dispatch = useAppDispatch();

  const messageUser = useMemo(
    () => users.find((user) => user.id === message.senderId),
    [users, message.senderId]
  );

  const activeUserReaction = useMemo(
    () => message.reactions.find((reaction) => reaction.userId === activeUser),
    [message.reactions, activeUser]
  );

  const isMine = message.senderId === activeUser;
  const avatarText = `${messageUser?.firstname.charAt(0)}${messageUser?.lastname.charAt(0)}`;
  const bubbleBg = isMine ? 'bg-[#166163] text-white' : 'bg-[#DBE6E6] text-[#868080]';
  const timestampColor = isMine ? 'text-gray-200' : 'text-gray-400';
  const alignSelf = isMine ? 'self-end' : 'self-start';

  // Tally reactions by their type, so we can show a count if > 1
  const reactionCounts = useMemo<Record<string, number>>(() => {
    return message.reactions.reduce<Record<string, number>>((counts, { reaction }) => {
      counts[reaction] = (counts[reaction] || 0) + 1;
      return counts;
    }, {});
  }, [message.reactions]);

  return (
    <>
      <MessageDialog open={openOptions} setOpen={setOpenOptions}>
        <div className="pb-4 px-4 flex-col-center relative">
          <button
            onClick={() => {
              dispatch(togglePinMessage(index));
              setOpenOptions(false);
            }}
            className={`flex-row-center ${
              message.pinned ? 'bg-blue-700 text-white' : 'text-blue-700'
            } h-8 w-8 rounded-full absolute top-0 hover:bg-blue-700 hover:text-white ease-in-out duration-300 right-2`}
          >
            <i className="fas fa-map-pin text-xl" />
          </button>
          <div className="flex-row-center space-x-3 mb-2">
            {[Reactions.LIKE, Reactions.LOVE, Reactions.DISLIKE].map((reaction: Reactions) => (
              <button
                key={reaction}
                onClick={() => {
                  const reactionObj: MessageReaction = {
                    userId: activeUser,
                    reaction: reaction,
                  };
                  dispatch(
                    reactToMessage({
                      messageId: index,
                      reaction: reactionObj,
                    })
                  );
                  setOpenOptions(false);
                }}
                className={`${
                  activeUserReaction !== undefined && activeUserReaction.reaction === reaction
                    ? 'bg-[#166163] text-white'
                    : 'bg-[#DBE6E6] text-[#868080]'
                } border-[1px] border-[#E0D8D8] rounded-full hover:bg-[#166163] hover:text-white ease-in-out duration-200 w-10 h-10`}
              >
                <i className={`fas ${reaction} text-lg`} />
              </button>
            ))}
          </div>
          <div
            className={`${bubbleBg} chat-message p-3 border-[1px] border-[#E0D8D8] text-left rounded-lg max-w-64 flex flex-row justify-between items-center w-fit`}
          >
            {message.text}
          </div>
          <div className="flex-col-center space-y-1 mt-2">
            {message.senderId === activeUser && (
              <button
                onClick={() => {
                  dispatch(deleteMessage(index));
                  setOpenOptions(false);
                }}
                className="flex flex-row justify-center relative items-center border-[1px] rounded-lg border-red-300 text-red-300 px-4 py-2 hover:bg-red-100 ease-in-out duration-200 w-64"
              >
                <span>Delete</span>
                <i className="fas fa-trash text-xl text-red-300 absolute right-3" />
              </button>
            )}
          </div>
        </div>
      </MessageDialog>

      <div
        className={`flex flex-row items-start ${
          isMine ? 'self-end flex-row-reverse space-x-reverse' : 'self-start'
        } space-x-3`}
      >
        <button className="flex-row-center p-2 rounded-full border-[1px] border-[#E0D8D8] bg-blue-100 w-10 h-10 flex-shrink-0">
          <span className="font-semibold text-gray-700">{avatarText}</span>
        </button>
        <div className="flex flex-col">
          {/* Message Bubble with Timestamp */}
          <button
            onClick={() => setOpenOptions(true)}
            className={`${bubbleBg} relative chat-message p-3 border-[1px] border-[#E0D8D8] text-left rounded-lg max-w-64 flex flex-col justify-center items-start hover:opacity-90 ease-in-out duration-200`}
          >
			{message.pinned && (
				<i className="fas fa-map-pin absolute top-0 right-1"></i>
			)}
            <span className="whitespace-pre-wrap break-words">{message.text}</span>
            <div className={`text-xs mt-1 ${timestampColor}`}>
              {formatMessageTimestamp(message.time)}
            </div>
          </button>

          {/* Reactions Row (with counts) */}
          {Object.entries(reactionCounts).length > 0 && (
            <div className={`${alignSelf} flex items-center space-x-1 mt-1`}>
              {Object.entries(reactionCounts).map(([reaction, count]) => (
                <div
                  key={reaction}
                  className="flex items-center justify-center bg-gray-200 rounded-full px-1.5 py-0.5"
                >
                  <i className={`fas ${reaction} text-xs text-gray-700`} />
                  {count > 1 && (
                    <span className="ml-1 text-xs text-gray-700">{count}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}