import client from '../client.ts'
import {sketches} from '../playground/registry'


export const allPagesQuery = `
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

const SiteMap = function () {
    return <div>loading</div>;
};

export async function getServerSideProps({ res }) {
    const baseUrl = 'https://www.bronislavmusil.com/';
    const pages = await client.fetch(allPagesQuery);
    const slugs = []

    slugs.push(`
        <loc>${baseUrl}</loc>
        <changefreq>weekly</changefreq>
        <priority>1</priority>
    `)

    const playground = [`${baseUrl}playground`, ...sketches.map((sketch) => `${baseUrl}playground/${sketch.slug}`)].map(
        (url) => `
        <loc>${url}</loc>
        <changefreq>monthly</changefreq>
        <priority>0.5</priority>
    `)

    const locations =  [
        ...slugs,
        ...playground,
        ...pages.map(
            (page) => createXmlEntry(`${baseUrl}projects/${page.slug}`, page.cover, page.title)
        )
    ]


    const createSitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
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
    res.setHeader('Content-Type', 'text/xml');
    res.write(createSitemap());
    res.end();
    return {
        props: {}
    };
}

export default SiteMap;