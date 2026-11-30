import type p5 from 'p5';
import {defaultParams, type PlaygroundEntry, type SketchContext} from './types';

interface MountOptions {
    /** p5 Friendly Error System — užitečné při vývoji, v produkci zbytečně zpomaluje. */
    readonly friendlyErrors?: boolean;
    /** Object the sketch reads as `ctx.params`; the caller mutates it to change values live. Defaults of `entry.controls` otherwise. */
    readonly params?: Readonly<Record<string, string>>;
    /** Object the sketch assigns its handlers to as `ctx.actions`; the caller calls them from its buttons. */
    readonly actions?: SketchContext['actions'];
    /** Called when the sketch shows or hides a control, see `ctx.setControlVisible`. */
    readonly setControlVisible?: SketchContext['setControlVisible'];
}

/**
 * Načte p5 a sketch a spustí ho v `container`. Volající je zodpovědný za `instance.remove()`.
 */
export async function mountSketch(
    entry: PlaygroundEntry,
    container: HTMLElement,
    {friendlyErrors = true, params = defaultParams(entry), actions = {}, setControlVisible = () => {}}: MountOptions = {},
): Promise<p5> {
    const [{default: P5}, {default: sketch}] = await Promise.all([import('p5'), entry.load()]);

    // Typy p5 ho deklarují jen na instanci, za běhu je to ale statická vlastnost třídy.
    (P5 as unknown as { disableFriendlyErrors: boolean }).disableFriendlyErrors = !friendlyErrors;

    return new P5((p) => sketch(p, {container, params, actions, setControlVisible}), container);
}
