import {defaultParams, type PlaygroundEntry, type SketchContext} from './types';

interface MountOptions {
    /** p5 Friendly Error System — užitečné při vývoji, v produkci zbytečně zpomaluje. */
    readonly friendlyErrors?: boolean;
    /** Object the sketch reads as `ctx.params`; the caller mutates it to change values live. Defaults of `entry.controls` otherwise. */
    readonly params?: Readonly<Record<string, string>>;
    /** Object the sketch assigns its handlers to as `ctx.actions`; the caller calls them from its buttons. */
    readonly actions?: SketchContext['actions'];
    /** Object the sketch assigns its upload handlers to as `ctx.uploads`; the caller calls them with picked or dropped files. */
    readonly uploads?: SketchContext['uploads'];
    /** Object the sketch reads as `ctx.viewInset`; the caller changes `left` live. Zero otherwise. */
    readonly viewInset?: SketchContext['viewInset'];
    /** Called when the sketch shows or hides a control, see `ctx.setControlVisible`. */
    readonly setControlVisible?: SketchContext['setControlVisible'];
}

/** A running sketch, a p5 instance or a wrapper around the cleanup of a sketch without p5 */
export interface MountedSketch {
    remove(): void;
}

/**
 * Načte sketch (a p5, když ho potřebuje) a spustí ho v `container`. Volající je zodpovědný za `instance.remove()`.
 */
export async function mountSketch(
    entry: PlaygroundEntry,
    container: HTMLElement,
    {friendlyErrors = true, params = defaultParams(entry), actions = {}, uploads = {}, viewInset = {left: 0}, setControlVisible = () => {}}: MountOptions = {},
): Promise<MountedSketch> {
    const ctx: SketchContext = {container, params, actions, uploads, viewInset, setControlVisible};

    if (entry.runtime === 'dom') {
        const {default: sketch} = await entry.load();
        return {remove: sketch(ctx)};
    }

    const [{default: P5}, {default: sketch}] = await Promise.all([import('p5'), entry.load()]);

    // Typy p5 ho deklarují jen na instanci, za běhu je to ale statická vlastnost třídy.
    (P5 as unknown as { disableFriendlyErrors: boolean }).disableFriendlyErrors = !friendlyErrors;

    return new P5((p) => sketch(p, ctx), container);
}
