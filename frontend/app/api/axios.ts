import axios, {HttpStatusCode} from 'axios';
import {store} from "~/store/store";
import {clearAccessToken, clearAuthStatus, setAccessToken} from "~/store/slices/userSlice";

const BASE_URI = import.meta.env.VITE_APP_URL as string;
// Create axios instance
const api = axios.create({
    baseURL: BASE_URI ?? "http://localhost:4000",
    withCredentials: true,
});

export const refreshApi = axios.create({
    baseURL: BASE_URI ?? "http://localhost:4000",
    withCredentials: true
})

/**
 * Request interceptor
 *
 * Adds our accessToken to all the outgoing requests on axios.
 */
api.interceptors.request.use(
    (config) => {
        const token = store.getState().user.accessToken;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);


/**
 * Response interceptor
 *
 * If the response is an UNAUTHORIZED error, we refresh our accessToken, then retry
 */
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        //Check that the response is unauthorized and is not a retry
        if (error.response?.status != HttpStatusCode.Unauthorized || originalRequest._retry) return Promise.reject(error);
        //Check that the request was not a login attempt
        if (originalRequest.url.includes('/auth/login') || originalRequest.url.includes('/auth/register'))
            return Promise.reject(error);

        originalRequest._retry = true;
        console.log('Retrying request with new access token');
        try {
            const newAccessToken = await refreshAccessToken()
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

            return api(originalRequest);
        } catch (refreshError) {
            store.dispatch(clearAccessToken());
            store.dispatch(clearAuthStatus());
            return Promise.reject(refreshError);
        }
    }
);


export const refreshAccessToken = async () => {
    // We don't want this request to be intercepted, so we use refreshApi
    const response = await refreshApi.get('/auth/refresh');
    const newAccessToken: string = response.data.token;

    store.dispatch(setAccessToken(newAccessToken));
    return newAccessToken;
}

export default api;