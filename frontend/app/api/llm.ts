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