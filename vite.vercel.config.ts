import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite-plus';

export default defineConfig({
    plugins: [tailwindcss(), vue()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'resources/js'),
            '@inertiajs/vue3': path.resolve(__dirname, 'resources/js/vercel-inertia-shim.ts'),
        },
    },
    publicDir: 'public',
    build: {
        outDir: 'dist',
        emptyOutDir: true,
    },
});
