import type p5 from 'p5';
import type {PlaygroundEntry} from './types';

interface MountOptions {
    /** p5 Friendly Error System — užitečné při vývoji, v produkci zbytečně zpomaluje. */
    readonly friendlyErrors?: boolean;
}

/**
 * Načte p5 a sketch a spustí ho v `container`. Sdílí ho web (Next) i lokální dev server (Vite),
 * takže se sketch chová v obou prostředích stejně. Volající je zodpovědný za `instance.remove()`.
 */
export async function mountSketch(
    entry: PlaygroundEntry,
    container: HTMLElement,
    {friendlyErrors = true}: MountOptions = {},
): Promise<p5> {
    const [{default: P5}, {default: sketch}] = await Promise.all([import('p5'), entry.load()]);

    // Typy p5 ho deklarují jen na instanci, za běhu je to ale statická vlastnost třídy.
    (P5 as unknown as { disableFriendlyErrors: boolean }).disableFriendlyErrors = !friendlyErrors;

    return new P5((p) => sketch(p, {container}), container);
}
