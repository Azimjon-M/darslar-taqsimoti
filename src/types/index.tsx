import type { ComponentType } from 'react';
import type { IconType } from 'react-icons';

type EmptyProps = Record<string, never>;

export interface AppRoute<TElementProps = EmptyProps> {
    id: string;
    name: string;
    path: string;
    element: ComponentType<TElementProps>;
    icon: IconType | null;
    hidden: boolean;
}

export type FormValues = {
    username: string;
    password: string;
    remember: boolean;
};

/** Backend xatolari uchun minimal kutiladigan payload */
export type ApiErrorResponse = {
    message?: string;
    error?: string;
    [key: string]: unknown;
};

export type ApiError = {
    status?: number;
    message: string;
    details?: unknown;
};

export type LoginPayload = {
    username: string;
    password: string;
};

export type LoginResponse = {
    refresh: string;
    access: string;
    user: {
        id: number;
        username: string;
        full_name: string;
        is_active: boolean;
    };
};
