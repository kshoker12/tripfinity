import React, { useEffect, useState, useRef } from 'react'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'
import { sendLLMStreamRequest } from '~/api/llm';
import { useAppSelector } from '~/store/hooks';
import { selectTrip } from '~/store/selectors/appSelectors';
import { selectDays } from '~/store/selectors/itinerariesSelectors';
import { getConversationExpiryTime, clearExpiredChatConversations, debugExpiryTime } from '~/utils/chatStorage'; // New import

type Message = {
	id: string
	content: string
	sender: 'user' | 'ai'
	timestamp: Date
}

export const ChatInterface = () => {
  const trip = useAppSelector(selectTrip);
  const itineraryDays = useAppSelector(selectDays);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [isRestored, setIsRestored] = useState(false);
  const [expiryTime, setExpiryTime] = useState<string | null>(null);
  
  // Create a unique key for each trip
  const storageKey = `chatbot-conversation-${trip?._id || 'default'}`;
  
  console.log('🚀 ChatInterface mounted:', { tripId: trip?._id, storageKey });
  
  const defaultMessages = [
    {
      id: '1',
      content: 'Hello! I\'m your AI Travel Assistant. I can help you with questions about your trip, suggest activities, provide travel tips, and much more. What would you like to know about your trip?',
      sender: 'ai' as const,
      timestamp: new Date(),
    },
  ];

  // Build comprehensive trip context
  const buildTripContext = () => {
    if (!trip) return 'No trip information available.';
    
    let context = `Trip: ${trip.name}
Duration: ${trip.startDate} to ${trip.endDate}
Description: ${trip.description || 'No description provided'}
Number of travelers: ${trip.members?.length || 0} people`;

    // Add trip members
    if (trip.members && trip.members.length > 0) {
      context += `\nTravelers: ${trip.members.map(member => member.firstName).join(', ')}`;
    }

    // Add itinerary activities
    if (itineraryDays && Array.isArray(itineraryDays) && itineraryDays.length > 0) {
      context += '\n\nPlanned Activities:';
      
      itineraryDays.forEach((day) => {
        if (day.activities && Array.isArray(day.activities) && day.activities.length > 0) {
          const date = new Date(day.date);
          const dayName = date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            month: 'short', 
            day: 'numeric' 
          });
          
          context += `\n${dayName}:`;
          day.activities.forEach(activity => {
            const time = activity.time ? ` at ${activity.time}` : '';
            const endTime = activity.endTime ? ` until ${activity.endTime}` : '';
            const notes = activity.notes ? ` (${activity.notes})` : '';
            context += `\n- ${activity.title}${time}${endTime}${notes}`;
          });
        }
      });
    } else {
      context += '\n\nNo activities planned yet. You can ask me for suggestions!';
    }

    return context;
  };

  // Simple localStorage hook
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const item = window.localStorage.getItem(storageKey);
      if (!item) return defaultMessages;
      
      const parsedItem = JSON.parse(item);
      const now = new Date().getTime();
      
      // Check if expired
      if (parsedItem.expiry && now > parsedItem.expiry) {
        window.localStorage.removeItem(storageKey);
        return defaultMessages;
      }
      
      // Convert timestamps back to Date objects
      if (parsedItem.value && Array.isArray(parsedItem.value)) {
        const messagesWithDates = parsedItem.value.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        
        // Check if this is a restored conversation (more than just the welcome message)
        if (messagesWithDates.length > 1) {
          setIsRestored(true);
          setTimeout(() => setIsRestored(false), 3000);
        }
        
        console.log('✅ Restored messages:', messagesWithDates);
        return messagesWithDates;
      }
      
      return defaultMessages;
    } catch (error) {
      console.error('❌ Error reading from localStorage:', error);
      return defaultMessages;
    }
  });

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (messages && messages.length > 0) {
      try {
        // Check if this conversation already exists in localStorage
        const existingItem = window.localStorage.getItem(storageKey);
        let expiry: number;
        
        if (existingItem) {
          // If conversation exists, keep the original expiry time
          const parsedItem = JSON.parse(existingItem);
          expiry = parsedItem.expiry;
        } else {
          // If this is a new conversation, set expiry to 1 hour from now
          const now = new Date().getTime();
          expiry = now + (1 * 60 * 60 * 1000); // 1 hour
        }
        
        const itemToStore = {
          value: messages,
          expiry
        };
        
        console.log('💾 Saving to localStorage:', { storageKey, messagesCount: messages.length, expiry: new Date(expiry).toLocaleString() });
        window.localStorage.setItem(storageKey, JSON.stringify(itemToStore));
      } catch (error) {
        console.error('❌ Error writing to localStorage:', error);
      }
    }
  }, [messages, storageKey]);

  // Update expiry time display
  useEffect(() => {
    if (trip?._id) {
      const updateExpiryTime = () => {
        // Debug the expiry time calculation
        debugExpiryTime(trip._id);
        
        const time = getConversationExpiryTime(trip._id);
        setExpiryTime(time);
      };
      
      updateExpiryTime();
      const interval = setInterval(updateExpiryTime, 60000); // Update every minute
      
      return () => clearInterval(interval);
    }
  }, [trip?._id]);

  // Clear expired conversations on mount
  useEffect(() => {
    clearExpiredChatConversations();
  }, []);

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

    setMessages((prev: Message[]) => [...prev, userMessage]);

    const tripContext = buildTripContext();
    
    const openAIMessages = [
      { 
        role: 'system', 
        content: `You are a helpful travel assistant with detailed knowledge about the user's specific trip. Format responses in clean Markdown. 
        Do not omit spaces between words or after punctuation.
        Preserve **all** spacing. Responses will be rendered with a Markdown parser and streamed live.
        
        Here is the complete trip information:
        ${tripContext}
        
        You can help with:
        - Questions about planned activities and timing
        - Suggestions for additional activities or restaurants
        - Travel tips and recommendations
        - Weather and packing advice
        - Transportation and logistics
        - Group coordination and planning
        - Any other travel-related questions
        
        Be specific and reference the actual trip details when possible. If asked about activities, mention the specific ones planned for their trip.
        If asked about other widgets in application such as budget, documents, gallery, or chat. Tell them you aren't aware of these widgets.
        `
      },
      ...messages.map((msg: Message) => ({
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

      setMessages((prev: Message[]) => {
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

    setMessages((prev: Message[]) =>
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
    <div className="flex flex-col h-full bg-transparent">
      {/* Restored conversation indicator */}
      {isRestored && (
        <div className="bg-blue-50/80 backdrop-blur-sm border-l-4 border-blue-400 p-3 mx-6 mt-4 rounded-r-lg">
          <div className="flex items-center">
            <i className="fas fa-history text-blue-500 mr-2"></i>
            <span className="text-sm text-blue-700">
              Previous conversation restored
              {expiryTime && (
                <span className="text-blue-500 ml-2">
                  • Expires in {expiryTime}
                </span>
              )}
            </span>
          </div>
        </div>
      )}
      
      <div className="overflow-y-auto hide-scrollbar flex-1 p-6 space-y-6">
        {messages.map((message: Message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        {isAiTyping && (
          <div className="flex items-center space-x-3 text-gray-500 text-sm ml-4">
            <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-sm border border-gray-100/50 inline-flex items-center space-x-2">
              <div className="flex space-x-1">
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
              </div>
              <span className="text-gray-600 font-medium">AI is thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="border-t border-gray-200/50 bg-white/40 backdrop-blur-sm p-6">
        <ChatInput onSendMessage={handleSendMessage} />
      </div>
    </div>
  )
}
