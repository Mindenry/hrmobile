import axios from 'axios';
import { API_URL } from '../../config';

let store: any = null;

export const injectStore = (_store: any) => {
    store = _store;
};

// เปิดไว้เฉพาะตอนไล่บั๊ก — console.log ไม่ทำให้ LogBox เด้งทับหน้าจอ
const API_DEBUG = false;

// ถ้า access token หมดอายุระหว่างใช้งาน ให้ขอ refresh token แล้วยิง request เดิมซ้ำ
// ใช้ promise เดียวร่วมกันเพื่อไม่ให้หลาย request ขอ refresh พร้อมกัน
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
    timeout: 15000,
});

client.interceptors.request.use(
    async (config) => {
        if (store) {
            const state = store.getState();
            const token = state.auth.token;
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        if (API_DEBUG) {
            console.log('API Request:', config.method?.toUpperCase(), config.url, config.baseURL);
        }
        return config;
    },
    (error) => {
        if (API_DEBUG) console.log('Request interceptor error:', error?.message);
        return Promise.reject(error);
    }
);

client.interceptors.response.use(
    (response) => {
        if (API_DEBUG) console.log('API Response:', response.config.url, response.status);
        return response;
    },
    async (error) => {
        const original = error.config;
        const status = error.response?.status;
        const isAuthCall = typeof original?.url === 'string' &&
            (original.url.includes('/auth/login') || original.url.includes('/auth/refresh'));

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

        // ข้อผิดพลาดจาก API ถูกจัดการต่อในชั้น UI แล้ว
        // ไม่เขียน console.error เพราะ LogBox จะเด้งกล่องแดงทับหน้าจอทุกครั้งที่เน็ตหลุด
        if (API_DEBUG) {
            console.log('API Error:', {
                url: error.config?.url,
                method: error.config?.method,
                status,
                message: error.message,
                code: error.code,
            });
        }
        return Promise.reject(error);
    }
);

export default client;
