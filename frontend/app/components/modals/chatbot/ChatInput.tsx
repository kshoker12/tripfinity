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
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex items-end bg-white rounded-2xl border border-gray-200 shadow-sm focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 overflow-hidden transition-all duration-200">
        <textarea
          className="flex-1 px-4 py-3 bg-transparent outline-none resize-none text-gray-800 placeholder-gray-400 text-sm leading-relaxed"
          placeholder="Ask me anything about your trip..."
          rows={1}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{ minHeight: '44px', maxHeight: '120px' }}
        />
        <button
          type="submit"
          className={`p-3 m-1 rounded-xl transition-all duration-200 ${
            message.trim() 
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-sm' 
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
          disabled={!message.trim()}
        >
          <SendIcon size={18} />
        </button>
      </div>
      <div className="text-xs text-gray-400 mt-2 px-1">
        Press Enter to send, Shift+Enter for new line
      </div>
    </form>
  )
}
