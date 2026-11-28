'use client'

// Global next/image loader for the static export (GitHub Pages), see next.config.mjs.
export default function imageLoader({src, width, quality}) {
    if (src.startsWith('https://cdn.sanity.io/')) {
        const url = new URL(src);
        url.searchParams.set('w', String(width));
        if (quality) url.searchParams.set('q', String(quality));
        return url.toString();
    }
    return src;
}
