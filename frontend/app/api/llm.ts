import api from "./axios";
const BASE_URI = import.meta.env.VITE_APP_URL || '/api';

export async function sendLLMRequest(query: string, context: string) {
    try {
        const resp = await api.post(`${BASE_URI}/llm`, { query, context });
        return resp.data;
    } catch (error) {
        console.error('Error in sendLLMRequest:', error);
    }
}

export async function sendLLMStreamRequest(
    messages: { role: string; content: string }[],
    onToken: (token: string) => void
  ) {
    try {
      const token = localStorage.getItem('accessToken'); 
  
      const resp = await fetch(`${BASE_URI}/llm/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ messages }),
      });
  
      if (!resp.body) throw new Error('No response body');
  
      const reader = resp.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let done = false;
  
      let buffer = '';

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        const chunk = decoder.decode(value);
      
        const lines = chunk
          .split('\n')
          .filter((line) => line.startsWith('data:'));
      
        for (const line of lines) {
            const data = line.replace(/^data:\s*/, '');
            if (data !== '[DONE]') {
              const parsed = JSON.parse(data);
              onToken(parsed.content); 
            }
        }
      
        done = done || readerDone;
      }
    } catch (err) {
      console.error('Streaming error:', err);
    }
  }