import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Las rutas relativas permiten publicar en una subcarpeta de GitHub Pages.
export default defineConfig({
    plugins: [react()],
    base: './',
    server: {
        port: 5173,
        strictPort: true,
    },
});
