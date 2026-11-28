import client from '../client.ts'
import {buildSitemap} from '../lib/sitemap.mjs'
import {sketches} from '../playground/registry'

// Server deployments only. The GitHub Pages workflow deletes this page and
// writes out/sitemap.xml with scripts/generate-sitemap.mjs instead.

const SiteMap = function () {
    return <div>loading</div>;
};

export async function getServerSideProps({ res }) {
    res.setHeader('Content-Type', 'text/xml');
    res.write(await buildSitemap(client, sketches));
    res.end();
    return {
        props: {}
    };
}

export default SiteMap;
