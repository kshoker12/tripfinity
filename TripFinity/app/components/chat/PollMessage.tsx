// PollMessage.tsx
import React, { useMemo, useState, useLayoutEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser, selectUsers } from '~/store/selectors/appSelectors';
import { votePoll } from '~/store/slices/chatSlice';
import { formatMessageTimestamp } from '~/utils/helpers';
import type { Sendable, Poll, PollOption } from '~/types/chatTypes';

interface PollMessageProps {
  message: Sendable;
  index: number;
}

export default function PollMessage({ message, index }: PollMessageProps) {
  const dispatch = useAppDispatch();
  const activeUser = useAppSelector(selectActiveUser);
  const users = useAppSelector(selectUsers);

  // Type‐narrow to Poll
  const poll = message as Poll;
  if (poll.type !== 'poll') return null;

  const messageUser = useMemo(
    () => users.find((u) => u.id === poll.senderId),
    [users, poll.senderId]
  );
  const isMine = poll.senderId === activeUser;
  const avatarText = `${messageUser?.firstname.charAt(0) || ''}${messageUser?.lastname.charAt(0) || ''}`;
  const bubbleBg = isMine ? 'bg-[#166163] text-white' : 'bg-[#DBE6E6] text-[#868080]';
  const timestampColor = isMine ? 'text-gray-200' : 'text-gray-400';
  const alignSelf = isMine ? 'self-end' : 'self-start';

  // Track measured width to fix it after initial render
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [fixedWidth, setFixedWidth] = useState<number | null>(null);

  // After the first render, measure and lock in width
  useLayoutEffect(() => {
    if (bubbleRef.current && fixedWidth === null) {
      setFixedWidth(bubbleRef.current.offsetWidth);
    }
  }, [fixedWidth]);

  // Determine if current user has voted and which option
  const userVotedOptionIdx = useMemo(() => {
    if (!poll.votedUsers.has(activeUser)) return -1;
    return poll.options.findIndex((opt) => opt.votes.has(activeUser));
  }, [poll.options, poll.votedUsers, activeUser]);

  // Total votes for each option
  const optionVoteCounts = useMemo<number[]>(() => {
    return poll.options.map((opt) => opt.votes.size);
  }, [poll.options]);

  const handleVote = (optionIdx: number) => {
    dispatch(votePoll({ pollIndex: index, userId: activeUser, option: optionIdx }));
  };

  return (
    <div
      className={`flex flex-row items-start ${
        isMine ? 'self-end flex-row-reverse space-x-reverse' : 'self-start'
      } space-x-3`}
    >
      {/* Avatar */}
      <button className="flex-row-center p-2 rounded-full border-[1px] border-[#E0D8D8] bg-blue-100 w-10 h-10 flex-shrink-0">
        <span className="font-semibold text-gray-700">{avatarText}</span>
      </button>

      {/* Poll Bubble */}
      <div className="flex flex-col">
        <div
          ref={bubbleRef}
          style={fixedWidth ? { width: fixedWidth } : undefined}
          className={`
            ${bubbleBg}
            chat-message
            p-3 border-[1px] border-[#E0D8E8]
            text-left rounded-lg
            flex flex-col space-y-3
            break-words
          `}
        >
          {/* Poll Question */}
          <div className="text-base font-medium">{poll.text}</div>

          {/* Poll Options */}
          <div className="flex flex-col space-y-2">
            {poll.options.map((opt: PollOption, idx: number) => {
              const votedHere = opt.votes.has(activeUser);
              return (
                <button
                  key={idx}
                  onClick={() => handleVote(idx)}
                  className={`
                    flex items-center justify-between
                    w-full
                    px-3 py-2
                    rounded-lg
                    border
                    ${
                      votedHere
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-100'
                    }
                    ease-in-out duration-200
                  `}
                >
                  <span className="whitespace-pre-wrap break-words">{opt.name}</span>
                  <span className="ml-2 text-sm font-semibold">{optionVoteCounts[idx]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Timestamp */}
        <div className={`${alignSelf} flex items-center space-x-1 mt-1`}>
          <span className={`text-xs ${timestampColor}`}>{formatMessageTimestamp(poll.time)}</span>
        </div>
      </div>
    </div>
  );
}