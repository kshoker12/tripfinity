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
    <div 
      className={`flex ${isUser ? 'flex-row-reverse justify-start' : 'flex-row justify-start'} mb-4 animate-[messageSlideIn_0.3s_ease-out]`}
    >
      {!isUser && (
        <div className="w-8 h-8 bg-gradient-to-br from-sage to-emerald-700 rounded-full flex items-center justify-center mr-3 flex-shrink-0 shadow-sm">
          <i className="fas fa-comment-dots text-center text-white" />
        </div>
      )}
      
      <div className={`max-w-[75%] ${isUser ? 'order-1' : 'order-2'}`}>
        <div
          className={`px-4 py-3 rounded-2xl shadow-sm transition-all duration-200 hover:shadow-md ${
            isUser 
              ? 'bg-gradient-to-br from-sage to-emerald-700 text-white rounded-br-md shadow-md' 
              : 'bg-white/90 backdrop-blur-sm text-gray-800 border border-gray-100/60 rounded-bl-md shadow-sm hover:border-gray-200/80'
          }`}
        >
          <div className={`prose prose-sm break-words max-w-none ${
            isUser ? 'prose-invert' : ''
          }`}>
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        </div>
        
        <div
          className={`text-xs mt-2 px-1 ${
            isUser 
              ? 'text-right text-gray-400' 
              : 'text-left text-gray-400'
          }`}
        >
          {message.timestamp.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>
      
      {isUser && (
        <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center ml-3 flex-shrink-0 shadow-sm">
          <i className="fas fa-user text-center text-white" />
        </div>
      )}
    </div>
  )
}
