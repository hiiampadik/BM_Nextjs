import client from '../client.ts'


export const allPagesQuery = `
  *[defined(slug.current)] {
    "slug": slug.current,
    "cover": cover.asset->url + "?w=600",
    "title": title.cs
  }
`;

const SiteMap = function () {
    return <div>loading</div>;
};

export async function getServerSideProps({ res }) {
    const baseUrl = process.env.SITE_URL || 'https://bronislavmusil.com/';

    const pages = await client.fetch(allPagesQuery);

    const slugs = []

    slugs.push(`
        <loc>${baseUrl}</loc>
        <changefreq>weekly</changefreq>
        <priority>1</priority>
    `)

    slugs.push(pages.map(
        (page) =>
            `
      <loc>${baseUrl}projects/${page.slug.replace('/', '')}</loc>
      <changefreq>weekly</changefreq>
      <priority>0.7</priority>
      <image:image>
        <image:loc>${page.cover}</image:loc>
        <image:title>${page.title}</image:title>
      </image:image>
    `
    ));

    const locations = [...slugs];

    const createSitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" 
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" 
        xmlns:xhtml="http://www.w3.org/1999/xhtml" 
        xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0" 
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" 
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"
    >
        ${locations.map((location) => `<url> ${location}</url>`).join('')}
    </urlset>
    `;
    res.setHeader('Content-Type', 'text/xml');
    res.write(createSitemap());
    res.end();
    return {
        props: {},
    };
}

export default SiteMap;