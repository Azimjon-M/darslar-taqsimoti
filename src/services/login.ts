// services/login.ts
import { axiosInstance } from './index';
import type { LoginResponse } from '../types';

export async function login(payload: { username: string; password: string }) {
    const { data } = await axiosInstance.post<LoginResponse>(
        'api/account/login/',
        payload
    );
    return data;
}
