import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';

const resolve = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Lokální vývoj sketchů bez Next.js: `yarn playground`
export default defineConfig({
    root: resolve('./dev'),
    // Stejný /public jako web — assety (obrázky, fonty) se v obou prostředích načítají ze stejné cesty.
    publicDir: resolve('../public'),
    resolve: {
        alias: {'@': resolve('..')},
    },
    server: {
        port: 5173,
    },
    clearScreen: false,
});
