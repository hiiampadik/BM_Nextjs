import type {PlaygroundEntry} from './types';

/**
 * Seznam projektů na /playground — v tomhle pořadí se zobrazují.
 * Nový sketch = nová složka v ./sketches + záznam sem.
 */
export const sketches: PlaygroundEntry[] = [
    {
        slug: 'noise-field',
        title: {cs: 'Šumové pole', en: 'Noise Field'},
        description: {
            cs: 'Částice plují po proudnicích Perlinova šumu. Kurzor je rozhání, kliknutím se pole vygeneruje znovu.',
            en: 'Particles drift along the flow lines of Perlin noise. The cursor pushes them away, a click regenerates the field.',
        },
        year: 2026,
        load: () => import('./sketches/noise-field/sketch'),
    },
];

export const findSketch = (slug: string): PlaygroundEntry | undefined =>
    sketches.find((sketch) => sketch.slug === slug);
