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
    className="relative inline-flex items-center size-14 justify-center p-3 shadow-lg cursor-pointer hover:scale-105 ease-in-out duration-300 active:scale-95 bg-gradient-to-br from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-full border-0 focus:outline-none focus:ring-4 focus:ring-blue-500/30 transition-all"
  >
    <MessageSquareIcon size={size} className="text-white" />
    {badgeCount > 0 && (
      <span className="absolute -top-1 -right-1 flex items-center justify-center h-6 w-6 text-xs font-bold text-white bg-red-500 rounded-full border-2 border-white shadow-sm animate-pulse">
        {badgeCount > 99 ? '99+' : badgeCount}
      </span>
    )}
    <div className="absolute inset-0 bg-white/20 rounded-full opacity-0 hover:opacity-100 transition-opacity duration-200" />
  </button>
)