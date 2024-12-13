import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Bronislav Musil",
        short_name: "Bronislav Musil",
        description: "Graphic Designer and Programmer based in Prague, Czech Republic",
        start_url: '/',
        display: 'standalone',
        background_color: '#fff',
        theme_color: '#f7dee5',
        icons: [
            {
                "src": "/favicon/web-app-manifest-192x192.png",
                "sizes": "192x192",
                "type": "image/png",
                "purpose": "maskable"
            },
            {
                "src": "/favicon/web-app-manifest-512x512.png",
                "sizes": "512x512",
                "type": "image/png",
                "purpose": "maskable"
            }
        ],
    }
}