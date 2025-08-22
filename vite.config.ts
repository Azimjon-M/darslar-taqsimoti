import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), tailwindcss()],
    server: {
        port: 8000, // kerakli port
        strictPort: true, // band bo'lsa ham aynan shu portni talab qiladi
        host: true, // 0.0.0.0 ga bind bo'ladi (LAN’dan kirish uchun)
    },
});
