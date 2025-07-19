import React from 'react'
import ReactMarkdown from 'react-markdown';

type MessageProps = {
  message: {
    id: string,
    content: string
    sender: 'user' | 'ai'
    timestamp: Date
  }
}
export const ChatMessage = ({ message }: MessageProps) => {
  const isUser = message.sender === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] px-4 py-3 rounded-lg ${isUser ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none shadow-sm'}`}
      >
        
        <div className="prose prose-sm break-words max-w-none">
            <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>
        <div
          className={`text-xs mt-1 ${isUser ? 'text-blue-100' : 'text-gray-500'}`}
        >
            {message.timestamp.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
            })}  
        </div>
      </div>
    </div>
  )
}
