import React, { useEffect, useState, useRef } from 'react'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'
import { sendLLMRequest } from '~/api/llm'
type Message = {
  id: string
  content: string
  sender: 'user' | 'ai'
  timestamp: Date
}
export const ChatInterface = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Hello! How can I assist you today?',
      sender: 'ai',
      timestamp: new Date(),
    },
  ])
  const [isAiTyping, setIsAiTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }
  useEffect(() => {
    scrollToBottom()
  }, [messages, isAiTyping])
  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content,
      sender: 'user',
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMessage])
    // Simulate AI response
    setIsAiTyping(true)
    setTimeout(async () => {
        const resp = await sendLLMRequest(userMessage.content, '');
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: resp || 'Sorry, I could not process your request.',
        sender: 'ai',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiMessage])
      setIsAiTyping(false)
    }, 1500)
  }

  return (
    <div className="flex flex-col w-full max-w-3xl mx-auto h-full p-4 bg-white">
      <header className="py-4 border-b border-gray-200">
        <h1 className="text-2xl font-semibold text-center text-gray-800">
          AI Assistant
        </h1>
      </header>
      <div className="overflow-y-auto hide-scrollbar py-4 flex-1 space-y-4">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        {isAiTyping && (
          <div className="flex items-center space-x-2 text-gray-500 text-sm ml-4">
            <div className="bg-gray-200 p-3 rounded-lg inline-flex">
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
            </div>
            <span>AI is typing...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <ChatInput onSendMessage={handleSendMessage} />
    </div>
  )
}
