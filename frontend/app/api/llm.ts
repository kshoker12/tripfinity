import api, {refreshAccessToken} from "./axios";
import {HttpStatusCode} from "axios";
import {store} from "~/store/store";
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
      let token = store.getState().user.accessToken;
      const fetchRequest = (accessToken) => fetch(`${BASE_URI}/llm/stream`, {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify({ messages }),
      });
  
      let resp = await fetchRequest(token);

      // If we're not authorized, we refresh
      if (resp.status === HttpStatusCode.Unauthorized) {
          token = await refreshAccessToken();
          resp = await fetchRequest(token);
      }
  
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

export async function getActivityRecommendations(params: {
    tripName: string;
    tripDescription?: string;
    startDate?: string;
    endDate?: string;
    destination: string;
    currentActivities?: Array<{
        title: string;
        type: string;
        time?: string;
        notes?: string;
    }>;
    numberOfPeople?: number;
    preferences?: string;
    budget?: string;
}) {
    try {
        const resp = await api.post(`${BASE_URI}/llm/activity-recommendations`, params);
        return resp.data;
    } catch (error) {
        console.error('Error getting activity recommendations:', error);
        throw error;
    }
}

export async function getActivityRecommendationsStream(
    params: {
        tripName: string;
        tripDescription?: string;
        startDate?: string;
        endDate?: string;
        destination: string;
        currentActivities?: Array<{
            title: string;
            type: string;
            time?: string;
            notes?: string;
        }>;
        numberOfPeople?: number;
        preferences?: string;
        budget?: string;
        numberOfRecommendations?: number;
    },
    onToken: (token: string) => void
) {
    try {
        let token = store.getState().user.accessToken;
        const fetchRequest = (accessToken) => fetch(`${BASE_URI}/llm/activity-recommendations/stream`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${accessToken}` } : {}),
            },
            body: JSON.stringify(params),
        });

        let resp = await fetchRequest(token);

        // If we're not authorized, we refresh
        if (resp.status === HttpStatusCode.Unauthorized) {
            token = await refreshAccessToken();
            resp = await fetchRequest(token);
        }

        if (!resp.body) throw new Error('No response body');

        const reader = resp.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let done = false;

        while (!done) {
            const { value, done: readerDone } = await reader.read();
            const chunk = decoder.decode(value);

            const lines = chunk
                .split('\n')
                .filter((line) => line.startsWith('data:'));

            for (const line of lines) {
                const data = line.replace(/^data:\s*/, '');
                if (data !== '[DONE]') {
                    try {
                        const parsed = JSON.parse(data);
                        if (parsed.content) {
                            console.log('Activity recommendations API received token:', parsed.content);
                            onToken(parsed.content);
                        } else if (parsed.error) {
                            throw new Error(parsed.error);
                        }
                    } catch (parseError) {
                        console.warn('Failed to parse streaming data:', data);
                    }
                }
            }

            done = done || readerDone;
        }
    } catch (err) {
        console.error('Streaming error:', err);
        throw err;
    }
}

export async function getTripRecommendationStream(
    preferences: {
        maxPricePerPerson?: string;
        startingLocations?: string[];
        numberOfPeople?: string;
        numberOfRecommendations?: string;
        startDate?: string;
        endDate?: string;
        flexibleDates?: boolean;
        customPreferences?: string;
        tripHistory?: Array<{
            name: string;
            startDate: string;
            endDate: string;
            numberOfPeople: number;
        }>;
    },
    onToken: (token: string) => void
) {
    try {
        let token = store.getState().user.accessToken;
        const fetchRequest = (accessToken) => fetch(`${BASE_URI}/llm/trip-recommendation/stream`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${accessToken}` } : {}),
            },
            body: JSON.stringify(preferences),
        });

        let resp = await fetchRequest(token);

        // If we're not authorized, we refresh
        if (resp.status === HttpStatusCode.Unauthorized) {
            token = await refreshAccessToken();
            resp = await fetchRequest(token);
        }

        if (!resp.body) throw new Error('No response body');

        const reader = resp.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let done = false;

        while (!done) {
            const { value, done: readerDone } = await reader.read();
            const chunk = decoder.decode(value);

            const lines = chunk
                .split('\n')
                .filter((line) => line.startsWith('data:'));

            for (const line of lines) {
                const data = line.replace(/^data:\s*/, '');
                if (data !== '[DONE]') {
                    try {
                        const parsed = JSON.parse(data);
                        if (parsed.content) {
                            onToken(parsed.content);
                        } else if (parsed.error) {
                            throw new Error(parsed.error);
                        }
                    } catch (parseError) {
                        console.warn('Failed to parse streaming data:', data);
                    }
                }
            }

            done = done || readerDone;
        }
    } catch (err) {
        console.error('Streaming error:', err);
        throw err;
    }
}