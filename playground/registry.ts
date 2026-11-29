import type {PlaygroundEntry} from './types';

/**
 * Seznam projektů na /playground — v tomhle pořadí se zobrazují.
 * Nový sketch = nová složka v ./sketches + záznam sem.
 */
export const sketches: PlaygroundEntry[] = [
    {
        slug: 'gyroscope',
        title: {cs: 'Gyroskop', en: 'Gyroscope'},
        load: () => import('./sketches/gyroscope/sketch'),
    },
    {
        slug: 'spirit-level',
        title: {cs: 'Vodováha', en: 'Spirit level'},
        controls: {
            color: {type: 'color', label: {cs: 'Barva', en: 'Color'}, default: '#ffffff'},
        },
        load: () => import('./sketches/spirit-level/sketch'),
    },
];

const REPOSITORY_URL = 'https://github.com/hiiampadik/BM_Nextjs';

/** Složka se všemi sketchi na GitHubu */
export const SOURCE_URL = `${REPOSITORY_URL}/tree/main/playground/sketches`;

/** Zdroják jednoho sketche na GitHubu — počítá s konvencí sketches/<slug>/sketch.ts */
export const sketchSourceUrl = (slug: string): string =>
    `${REPOSITORY_URL}/blob/main/playground/sketches/${slug}/sketch.ts`;

export const findSketch = (slug: string): PlaygroundEntry | undefined =>
    sketches.find((sketch) => sketch.slug === slug);
