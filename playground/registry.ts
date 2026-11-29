import type {PlaygroundEntry} from './types';

/**
 * Seznam projektů na /playground — v tomhle pořadí se zobrazují.
 * Nový sketch = nová složka v ./sketches + záznam sem.
 */
export const sketches: PlaygroundEntry[] = [
    {
        slug: 'delete-me',
        title: {cs: 'Prázdný sketch', en: 'Empty sketch'},
        description: {cs: 'Prázdný sketch na zkoušku.', en: 'An empty sketch for testing.'},
        year: 2026,
        load: () => import('./sketches/delete-me/sketch'),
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
