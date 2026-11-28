// Shared by pages/sitemap.xml.jsx (server deployment) and scripts/generate-sitemap.mjs
// (static export for GitHub Pages, where getServerSideProps doesn't exist).

const BASE_URL = 'https://www.bronislavmusil.com/';

const allPagesQuery = `
  *[defined(slug.current)] {
    "slug": slug.current,
    "cover": cover.asset->url + "?w=600",
    "title": title.cs
  }
`;

function createXmlEntry(url, cover, title) {
    return `
      <loc>${url}</loc>
      <changefreq>weekly</changefreq>
      <priority>0.7</priority>
      <image:image>
        <image:loc>${cover}</image:loc>
        <image:title>${title}</image:title>
      </image:image>
`;
}

// sketches: playground/registry entries ({slug})
export async function buildSitemap(client, sketches = []) {
    const pages = await client.fetch(allPagesQuery);

    const locations = [
        `
        <loc>${BASE_URL}</loc>
        <changefreq>weekly</changefreq>
        <priority>1</priority>
    `,
        ...[`${BASE_URL}playground`, ...sketches.map((sketch) => `${BASE_URL}playground/${sketch.slug}`)].map(
            (url) => `
        <loc>${url}</loc>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    `),
        ...pages.map(
            (page) => createXmlEntry(`${BASE_URL}projects/${page.slug}`, page.cover, page.title)
        ),
    ];

    return `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"
    >
        ${locations.map((slug) => `<url>${slug}</url>`).join('')}
    </urlset>
    `;
}
