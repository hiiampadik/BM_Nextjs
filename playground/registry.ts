import type {PlaygroundEntry} from './types';

/**
 * Seznam projektů na /playground — v tomhle pořadí se zobrazují.
 * Nový sketch = nová složka v ./sketches + záznam sem.
 */
export const sketches: PlaygroundEntry[] = [];

export const findSketch = (slug: string): PlaygroundEntry | undefined =>
    sketches.find((sketch) => sketch.slug === slug);
