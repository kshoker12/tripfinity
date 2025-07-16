import React, { useState } from 'react'
import { SendIcon } from 'lucide-react'
type ChatInputProps = {
  onSendMessage: (message: string) => void
}
export const ChatInput = ({ onSendMessage }: ChatInputProps) => {
  const [message, setMessage] = useState('')
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (message.trim()) {
      onSendMessage(message)
      setMessage('')
    }
  }
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }
  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 border-t border-gray-200 pt-4"
    >
      <div className="flex items-center bg-white rounded-lg border border-gray-300 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 overflow-hidden">
        <textarea
          className="flex-1 px-4 py-3 bg-transparent outline-none resize-none text-gray-800 placeholder-gray-500"
          placeholder="Type your message..."
          rows={1}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          type="submit"
          className="p-3 text-blue-600 hover:text-blue-700 focus:outline-none transition-colors"
          disabled={!message.trim()}
        >
          <SendIcon
            size={20}
            className={message.trim() ? 'text-blue-600' : 'text-gray-400'}
          />
        </button>
      </div>
    </form>
  )
}
