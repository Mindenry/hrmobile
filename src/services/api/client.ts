import axios from 'axios';
import { API_URL } from '../../config';

// Define a type for the store getState function to avoid importing the whole Store type if possible,
// or just use any if we want to be loose until fully refactored.
// For now, let's keep it simple and allow injection of the store.
let store: any = null;

export const injectStore = (_store: any) => {
    store = _store;
};

// กันไม่ให้หลาย request ที่ 401 พร้อมกันยิง refresh ซ้อนกัน (จะทำให้ token ถูกใช้ซ้ำ)
let refreshPromise: Promise<string | null> | null = null;

const refreshAccessToken = (): Promise<string | null> => {
    if (!refreshPromise) {
        refreshPromise = (async () => {
            if (!store) return null;
            const refreshToken = store.getState().auth.refreshToken;
            if (!refreshToken) return null;

            try {
                const refreshed = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
                const newToken = refreshed.data?.token;
                if (!newToken) return null;

                store.dispatch({
                    type: 'auth/setTokens',
                    payload: { token: newToken, refreshToken: refreshed.data?.refreshToken },
                });
                return newToken as string;
            } catch {
                return null;
            }
        })().finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
};

const client = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 15000, // 15 seconds timeout
});

// Add interceptor to add token
client.interceptors.request.use(
    async (config) => {
        if (store) {
            const state = store.getState();
            const token = state.auth.token;
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        console.log('API Request:', config.method?.toUpperCase(), config.url);
        console.log('Base URL:', config.baseURL);
        return config;
    },
    (error) => {
        console.error('Request interceptor error:', error);
        return Promise.reject(error);
    }
);

// Add response interceptor for better error handling
client.interceptors.response.use(
    (response) => {
        console.log('API Response:', response.config.url, response.status);
        return response;
    },
    async (error) => {
        const original = error.config;
        const status = error.response?.status;
        const isAuthCall = typeof original?.url === 'string' &&
            (original.url.includes('/auth/login') || original.url.includes('/auth/refresh'));

        // access token หมดอายุ → ต่ออายุด้วย refresh token แล้วยิง request เดิมซ้ำ
        if (status === 401 && original && !original._retried && !isAuthCall && store) {
            original._retried = true;

            const newToken = await refreshAccessToken();
            if (newToken) {
                original.headers = original.headers ?? {};
                original.headers.Authorization = `Bearer ${newToken}`;
                return client(original);
            }

            store.dispatch({ type: 'auth/logout' });
        }

        // 只在开发环境或重要错误时记录详细信息
        if (__DEV__ || error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED') {
            console.error('API Error:', {
                url: error.config?.url,
                method: error.config?.method,
                status: error.response?.status,
                message: error.message,
                code: error.code,
                baseURL: error.config?.baseURL,
            });
        }
        return Promise.reject(error);
    }
);

export default client;
