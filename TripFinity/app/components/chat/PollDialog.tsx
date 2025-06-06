// PollDialog.tsx
import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '~/store/hooks';
import { selectActiveUser } from '~/store/selectors/appSelectors';
import { selectPinnedChat } from '~/store/selectors/chatSelectors';
import { sendMessage } from '~/store/slices/chatSlice';
import {
  SendableTypes,
  type Poll,
  type PollOption,
} from '~/types/chatTypes';

export default function PollDialog({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
}) {
  const dispatch = useAppDispatch();
  const activeUser = useAppSelector(selectActiveUser);
  const pinnedChat = useAppSelector(selectPinnedChat);

  // Local state for question and options
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<PollOption[]>([
    { name: '', votes: new Set<number>() },
    { name: '', votes: new Set<number>() },
  ]);

  // Add a new blank option (up to, say, 5)
  const addOption = () => {
    if (options.length < 5) {
      setOptions((prev) => [...prev, { name: '', votes: new Set<number>() }]);
    }
  };

  // Remove an option by index (keep at least 2)
  const removeOption = (idx: number) => {
    if (options.length > 2) {
      setOptions((prev) => prev.filter((_, i) => i !== idx));
    }
  };

  // Update the option’s text
  const updateOptionText = (idx: number, text: string) => {
    setOptions((prev) =>
      prev.map((opt, i) => (i === idx ? { ...opt, name: text } : opt))
    );
  };

  // Create and dispatch a Poll
  const createPoll = () => {
    // Filter out any empty option names
    const filteredOptions = options
      .map((opt) => ({ ...opt, votes: new Set<number>() }))
      .filter((opt) => opt.name.trim() !== '');

    if (question.trim() === '' || filteredOptions.length < 2) {
      return;
    }

    const newPoll: Poll = {
      time: new Date().toISOString(),
      senderId: activeUser,
      text: question.trim(),
      type: SendableTypes.POLL,
      active: true,
      pinned: pinnedChat,
      reactions: [],
      options: filteredOptions,
      votedUsers: new Set<number>(),
    };

    dispatch(sendMessage(newPoll));
    // Reset local state
    setQuestion('');
    setOptions([
      { name: '', votes: new Set<number>() },
      { name: '', votes: new Set<number>() },
    ]);
    setOpen(false);
  };

  const cancel = () => {
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      className="
        absolute
        bottom-full mb-2
        right-0
        bg-white rounded-lg shadow-lg z-50
        p-4 w-80
      "
    >
      <h3 className="text-lg font-semibold mb-3">Create a Poll</h3>

      {/* Question Input */}
      <div className="flex flex-col mb-4">
        <label className="text-sm font-medium mb-1">Question</label>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="
            border border-gray-300 rounded-lg px-3 py-2
            focus:outline-none focus:ring-2 focus:ring-blue-300
          "
          placeholder="Enter your poll question"
        />
      </div>

      {/* Options List */}
      <div className="flex flex-col space-y-2 mb-4">
        <label className="text-sm font-medium">Options</label>
        {options.map((opt, idx) => (
          <div key={idx} className="flex items-center space-x-2">
            <input
              type="text"
              value={opt.name}
              onChange={(e) => updateOptionText(idx, e.target.value)}
              className="
                flex-1 border border-gray-300 rounded-lg px-3 py-2
                focus:outline-none focus:ring-2 focus:ring-blue-300
              "
              placeholder={`Option ${idx + 1}`}
            />
            {options.length > 2 && (
              <button
                onClick={() => removeOption(idx)}
                className="text-red-500 hover:text-red-700 focus:outline-none"
                aria-label="Remove option"
              >
                <i className="fas fa-trash-alt" />
              </button>
            )}
          </div>
        ))}

        {/* Add Option Button */}
        <button
          onClick={addOption}
          className="
            flex items-center justify-center
            text-blue-600 hover:text-blue-800
            text-sm font-medium
            focus:outline-none
          "
        >
          <i className="fas fa-plus mr-1"></i> Add Option
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-2">
        <button
          onClick={cancel}
          className="
            px-3 py-1.5 rounded-lg
            border border-gray-300 text-gray-600
            hover:bg-gray-100 focus:outline-none
          "
        >
          Cancel
        </button>
        <button
          onClick={createPoll}
          className="
            px-3 py-1.5 rounded-lg
            bg-blue-600 text-white
            hover:bg-blue-700 focus:outline-none
            disabled:bg-blue-300 disabled:cursor-not-allowed
          "
          disabled={
            question.trim() === '' ||
            options.filter((o) => o.name.trim() !== '').length < 2
          }
        >
          Create Poll
        </button>
      </div>
    </div>
  );
}