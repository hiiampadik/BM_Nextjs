// Writes sitemap.xml into the static export. Usage: node scripts/generate-sitemap.mjs [outDir]
import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createClient} from '@sanity/client';
import {sanityConfig} from '../sanity/config.mjs';
import {buildSitemap} from '../lib/sitemap.mjs';

const outDir = process.argv[2] ?? 'out';
const target = join(outDir, 'sitemap.xml');

await writeFile(target, await buildSitemap(createClient(sanityConfig)));
console.log(`Wrote ${target}`);
