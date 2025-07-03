import axios from 'axios';

const BASE_URI = import.meta.env.VITE_APP_URL as string;
// Create axios instance
const api = axios.create({
    baseURL: BASE_URI ?? "http://localhost:4000"// Adjust this according to your API base URL
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;