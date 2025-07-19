// ChatIconButton.tsx
import React from 'react'
import { MessageSquareIcon } from 'lucide-react'

export interface ChatIconButtonProps {
  /** Click handler */
  onClick?: () => void
  /** Optional unread badge count */
  badgeCount?: number
  /** Icon size in pixels */
  size?: number
}

export const ChatIconButton: React.FC<ChatIconButtonProps> = ({
  onClick,
  badgeCount = 0,
  size = 20,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Open chat"
    className="relative inline-flex items-center size-12 justify-center p-2 panel-shadow cursor-pointer hover:scale-110 ease-in-out duration-300 active:scale-90 bg-white rounded-full border border-gray-200 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sage"
  >
    <MessageSquareIcon size={size} className="text-sage" />
    {badgeCount > 0 && (
      <span className="absolute top-0 right-0 flex items-center justify-center h-4 w-4 text-xs font-semibold text-white bg-red-500 rounded-full transform translate-x-1/2 -translate-y-1/2">
        {badgeCount}
      </span>
    )}
  </button>
)