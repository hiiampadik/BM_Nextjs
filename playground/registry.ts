import type {PlaygroundEntry} from './types';

/**
 * Seznam projektů na /playground — v tomhle pořadí se zobrazují.
 * Nový sketch = nová složka v ./sketches + záznam sem.
 */
export const sketches: PlaygroundEntry[] = [
    {
        slug: 'gyroscope',
        title: {cs: 'Gyroskop', en: 'Gyroscope'},
        description: {
            cs: 'Rychlost otáčení zařízení kolem os x, y, z z gyroskopu telefonu.',
            en: 'Rotation rate of the device around the x, y, z axes from the phone\'s gyroscope.',
        },
        year: 2026,
        load: () => import('./sketches/gyroscope/sketch'),
    },
    {
        slug: 'spirit-level',
        title: {cs: 'Vodováha', en: 'Spirit level'},
        description: {
            cs: 'Bublina, která ukazuje náklon zařízení dopředu a do stran.',
            en: 'A bubble showing how the device is tilted front to back and side to side.',
        },
        year: 2026,
        load: () => import('./sketches/spirit-level/sketch'),
    },
];

const REPOSITORY_URL = 'https://github.com/hiiampadik/BM_portfolio_nextjs_2';

/** Složka se všemi sketchi na GitHubu */
export const SOURCE_URL = `${REPOSITORY_URL}/tree/main/playground/sketches`;

/** Zdroják jednoho sketche na GitHubu — počítá s konvencí sketches/<slug>/sketch.ts */
export const sketchSourceUrl = (slug: string): string =>
    `${REPOSITORY_URL}/blob/main/playground/sketches/${slug}/sketch.ts`;

export const findSketch = (slug: string): PlaygroundEntry | undefined =>
    sketches.find((sketch) => sketch.slug === slug);
