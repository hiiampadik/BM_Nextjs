import type {PlaygroundEntry} from './types';

/**
 * Seznam projektů na /playground — v tomhle pořadí se zobrazují.
 * Nový sketch = nová složka v ./sketches + záznam sem.
 */
export const sketches: PlaygroundEntry[] = [
    {
        slug: 'gyroscope',
        title: {cs: 'Gyroskop', en: 'Gyroscope'},
        controls: {
            tileSize: {type: 'slider', label: {cs: 'Velikost čtverečku', en: 'Tile size'}, min: 5, max: 30, step: 1, default: 20},
            tileRatio: {type: 'slider', label: {cs: 'Poměr čtverečku', en: 'Tile ratio'}, min: 0.25, max: 1.75, step: 0.05, default: 1},
        },
        load: () => import('./sketches/gyroscope/sketch'),
    },
    {
        slug: 'spirit-level',
        title: {cs: 'Vodováha', en: 'Spirit level'},
        actions: {
            clear: {label: {cs: 'Vymazat', en: 'Clear'}},
            download: {label: {cs: 'Stáhnout SVG', en: 'Download SVG'}, section: {cs: 'Stažení', en: 'Download'}},
            copy: {label: {cs: 'Kopírovat SVG', en: 'Copy SVG'}, section: {cs: 'Stažení', en: 'Download'}},
        },
        controls: {
            color: {type: 'color', label: {cs: 'Barva', en: 'Color'}, default: '#ffffff'},
            tileSize: {type: 'slider', label: {cs: 'Velikost čtverečku', en: 'Tile size'}, min: 5, max: 30, step: 1, default: 20},
            tileRatio: {type: 'slider', label: {cs: 'Poměr čtverečku', en: 'Tile ratio'}, min: 0.25, max: 1.75, step: 0.05, default: 1},
            brush: {type: 'brush', label: {cs: 'Štětec', en: 'Brush'}, minSize: 1, maxSize: 12, default: 'square-1'},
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
