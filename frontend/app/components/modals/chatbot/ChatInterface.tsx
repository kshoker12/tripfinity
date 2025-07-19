import React, { useEffect, useState, useRef } from 'react'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'
import { sendLLMStreamRequest } from '~/api/llm';
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';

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
  const trip = useAppSelector(selectTrip);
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
  if (!content.trim()) return;

  const userMessage: Message = {
    id: Date.now().toString(),
    content,
    sender: 'user',
    timestamp: new Date(),
  };

  setMessages((prev) => [...prev, userMessage]);

  const openAIMessages = [
    { role: 'system', content: `You are a helpful travel assistant. Format responses in clean Markdown. 
    Do not omit spaces between words or after punctuation.
    Preserve **all** spacing. Responses will be rendered with a Markdown parser and streamed live.
    User is going on a trip called ${trip?.name} from ${trip?.startDate} to ${trip?.endDate} and the trip description is ${trip?.description}.`},
    ...messages.map((msg) => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.content,
    })),
    { role: 'user', content },
  ];

  setIsAiTyping(true);

  let aiResponse = '';

  await sendLLMStreamRequest(openAIMessages, (token: string) => {
    aiResponse += token;
    console.log(JSON.stringify(token));

    setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.sender === 'ai' && last.id === 'streaming') {
          return [
            ...prev.slice(0, -1),
            {
              ...last,
              content: last.content + token, 
            },
          ];
        }
      
        return [
          ...prev,
          {
            id: 'streaming',
            sender: 'ai',
            content: token, 
            timestamp: new Date(),
          },
        ];
      });
  });

  setMessages((prev) =>
  prev.map((msg) =>
    msg.id === 'streaming'
      ? {
          ...msg,
          id: Date.now().toString(),
          timestamp: new Date(),
        }
      : msg
  )
);
  setIsAiTyping(false);
};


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
