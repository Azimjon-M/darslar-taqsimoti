import axios, { AxiosError, AxiosHeaders } from 'axios';
import type { AxiosInstance } from 'axios';
import type { ApiError, ApiErrorResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;

if (!API_BASE_URL) {
    console.warn('⚠️ VITE_API_BASE_URL topilmadi. .env ni tekshiring.');
}

export const axiosInstance: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
});

export function getToken(): string | null {
    return localStorage.getItem('access_token');
}
export function setToken(token: string | null): void {
    if (token) localStorage.setItem('access_token', token);
    else localStorage.removeItem('access_token');
}
export function setRole(role: string | null): void {
    if (role) localStorage.setItem('role', role);
    else localStorage.removeItem('role');
}

function normalizeError(error: AxiosError<ApiErrorResponse>): ApiError {
    const status = error.response?.status;
    const payload = error.response?.data;
    const message =
        payload?.message ?? payload?.error ?? error.message ?? 'Unknown error';
    return { status, message, details: payload };
}

// Request interceptor: tokenni headerga qo'shish
axiosInstance.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
        // headers hozirgi ko'rinishini tekshiramiz va AxiosHeaders ga keltiramiz
        if (config.headers instanceof AxiosHeaders) {
            config.headers.set('Authorization', `Bearer ${token}`);
        } else if (config.headers) {
            // mavjud plain objectni AxiosHeaders ga o'girish
            config.headers = new AxiosHeaders(config.headers);
            (config.headers as AxiosHeaders).set(
                'Authorization',
                `Bearer ${token}`
            );
        } else {
            // headers yo'q bo'lsa yangisini yasaymiz
            config.headers = new AxiosHeaders();
            (config.headers as AxiosHeaders).set(
                'Authorization',
                `Bearer ${token}`
            );
        }
    }
    return config;
});

// Response interceptor: 401 bo'lsa tozalash + xatoni tipga keltirish
axiosInstance.interceptors.response.use(
    (res) => res,
    (err) => {
        if (axios.isAxiosError<ApiErrorResponse>(err)) {
            if (err.response?.status === 401) {
                setToken(null);
                setRole(null);
                // ixtiyoriy: window.location.href = "/login";
            }
            return Promise.reject(normalizeError(err));
        }
        const message = err instanceof Error ? err.message : 'Unknown error';
        const apiErr: ApiError = { message };
        return Promise.reject(apiErr);
    }
);
