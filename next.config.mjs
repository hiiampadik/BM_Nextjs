/** @type {import('next').NextConfig} */
const nextConfig = {
    // Static export for GitHub Pages.
    // Locales are plain URL segments (Czech at the root, English in pages/en),
    // because built-in i18n routing needs a server.
    output: 'export',

    devIndicators: false,

    // No image optimization server on GitHub Pages: Sanity images get resized by the
    // Sanity CDN, local files are served as they are.
    images: {
        loader: 'custom',
        loaderFile: './utils/imageLoader.js',
        deviceSizes: [320, 480, 800, 1300, 1600, 2000],
    },
};

export default nextConfig;
