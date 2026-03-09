/** @type {import('next').NextConfig} */
const nextConfig = {
    i18n: {
        locales: ['default', "cs", "en"],
        defaultLocale: "cs",
        localeDetection: false,
    },

    images: {
        deviceSizes: [320, 480, 800, 1300, 1600, 2000],
    },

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
};

export default nextConfig;
