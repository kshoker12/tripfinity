// Utility functions for chatbot localStorage management

export const CHAT_STORAGE_PREFIX = 'chatbot-conversation-';
export const CHAT_EXPIRY_HOURS = 1;

export interface ChatStorageItem {
  value: any;
  expiry: number;
}

/**
 * Get all chatbot conversation keys from localStorage
 */
export const getChatStorageKeys = (): string[] => {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(CHAT_STORAGE_PREFIX)) {
      keys.push(key);
    }
  }
  return keys;
};

/**
 * Clear all expired chatbot conversations
 */
export const clearExpiredChatConversations = (): void => {
  const keys = getChatStorageKeys();
  const now = new Date().getTime();
  
  keys.forEach(key => {
    try {
      const item = localStorage.getItem(key);
      if (item) {
        const parsedItem: ChatStorageItem = JSON.parse(item);
        if (parsedItem.expiry && now > parsedItem.expiry) {
          localStorage.removeItem(key);
          console.log(`Cleared expired conversation: ${key}`);
        }
      }
    } catch (error) {
      console.error(`Error checking expiration for ${key}:`, error);
      // Remove corrupted data
      localStorage.removeItem(key);
    }
  });
};

/**
 * Get conversation expiry time as a readable string
 */
export const getConversationExpiryTime = (tripId: string): string | null => {
  try {
    const key = `${CHAT_STORAGE_PREFIX}${tripId}`;
    const item = localStorage.getItem(key);
    if (!item) return null;
    
    const parsedItem: ChatStorageItem = JSON.parse(item);
    if (!parsedItem.expiry) return null;
    
    const expiryDate = new Date(parsedItem.expiry);
    const now = new Date();
    const timeLeft = expiryDate.getTime() - now.getTime();
    
    console.log('🕐 Expiry calculation:', {
      tripId,
      expiryTimestamp: parsedItem.expiry,
      expiryDate: expiryDate.toLocaleString(),
      now: now.toLocaleString(),
      timeLeftMs: timeLeft,
      timeLeftMinutes: Math.floor(timeLeft / (1000 * 60))
    });
    
    if (timeLeft <= 0) return null;
    
    const minutesLeft = Math.floor(timeLeft / (1000 * 60));
    const hoursLeft = Math.floor(minutesLeft / 60);
    const remainingMinutes = minutesLeft % 60;
    
    const result = hoursLeft > 0 ? `${hoursLeft}h ${remainingMinutes}m` : `${remainingMinutes}m`;
    console.log('⏰ Expiry result:', result);
    
    return result;
  } catch (error) {
    console.error('Error getting conversation expiry time:', error);
    return null;
  }
};

/**
 * Check if a conversation exists and is not expired
 */
export const hasActiveConversation = (tripId: string): boolean => {
  try {
    const key = `${CHAT_STORAGE_PREFIX}${tripId}`;
    const item = localStorage.getItem(key);
    if (!item) return false;
    
    const parsedItem: ChatStorageItem = JSON.parse(item);
    const now = new Date().getTime();
    
    return !!(parsedItem.expiry && now < parsedItem.expiry);
  } catch (error) {
    console.error('Error checking active conversation:', error);
    return false;
  }
};

/**
 * Clear a specific conversation
 */
export const clearConversation = (tripId: string): void => {
  const key = `${CHAT_STORAGE_PREFIX}${tripId}`;
  localStorage.removeItem(key);
};

/**
 * Clear all chatbot conversations (expired or not)
 */
export const clearAllChatConversations = (): void => {
  const keys = getChatStorageKeys();
  keys.forEach(key => {
    localStorage.removeItem(key);
  });
};

/**
 * Debug function to test expiry time functionality
 */
export const debugExpiryTime = (tripId: string): void => {
  try {
    const key = `${CHAT_STORAGE_PREFIX}${tripId}`;
    const item = localStorage.getItem(key);
    
    if (!item) {
      console.log('🔍 No conversation found for trip:', tripId);
      return;
    }
    
    const parsedItem: ChatStorageItem = JSON.parse(item);
    const now = new Date().getTime();
    const expiryDate = new Date(parsedItem.expiry);
    
    console.log('🔍 Debug expiry info:', {
      tripId,
      key,
      hasExpiry: !!parsedItem.expiry,
      expiryTimestamp: parsedItem.expiry,
      expiryDate: expiryDate.toLocaleString(),
      now: new Date(now).toLocaleString(),
      timeLeftMs: parsedItem.expiry - now,
      timeLeftMinutes: Math.floor((parsedItem.expiry - now) / (1000 * 60)),
      isExpired: now > parsedItem.expiry,
      messagesCount: parsedItem.value?.length || 0
    });
  } catch (error) {
    console.error('Error debugging expiry time:', error);
  }
}; 