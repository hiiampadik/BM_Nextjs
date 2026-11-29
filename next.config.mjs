const isGithubPages = process.env.GITHUB_PAGES === 'true';

const deviceSizes = [320, 480, 800, 1300, 1600, 2000];

/** @type {import('next').NextConfig} */
const nextConfig = {
    // Locales are plain URL segments (Czech at the root, English in pages/en),
    // because built-in i18n routing needs a server.

    devIndicators: false,

    ...(isGithubPages && {
        output: 'export',
        // No image optimization server on GitHub Pages: Sanity images get resized by the
        // Sanity CDN, local files are served as they are.
        images: {
            loader: 'custom',
            loaderFile: './utils/imageLoader.js',
            deviceSizes,
        },
    }),

    ...(!isGithubPages && {
        images: {
            deviceSizes,
        },

        // Custom headers need a server, so they only apply outside GitHub Pages.
        async headers() {
            return [
                {
                    source: '/(.*)',
                    headers: [
                        {key: 'X-Content-Type-Options', value: 'nosniff'},
                        {key: 'X-Frame-Options', value: 'DENY'},
                        {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
                    ],
                },
            ]
        },
    }),
};

export default nextConfig;
