// services/auth.ts
import { axiosInstance } from './index';

const ep = '/api/account/logout/';

/**
 * Logout: serverga refresh_token bilan POST, so‘ng storage tozalanadi.
 */
export async function logout(): Promise<void> {
    try {
        const refresh_token = localStorage.getItem('refresh_token');

        // refresh_token bo'lsa serverga yuboramiz (JSON body!)
        if (refresh_token) {
            await axiosInstance.post(ep, { refresh: refresh_token });
            // Agar sizning backend DRF SimpleJWT bo'lsa, shunday bo'lishi ham mumkin:
            // await axiosInstance.post(ep, { refresh: refresh_token });
        }
    } catch (err) {
        // Logout serverda muvaffaqiyatsiz bo‘lishi mumkin — baribir localni tozalaymiz
        console.error('Logout error:', err);
    } finally {
        // Har holda localStorage tozalanadi
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('role');
        localStorage.removeItem('username');
        localStorage.removeItem('full_name');
        localStorage.removeItem('remember'); // kerak bo'lmasa olib tashlashingiz mumkin
    }
}
