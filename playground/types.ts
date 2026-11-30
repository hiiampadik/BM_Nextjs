import type p5 from 'p5';

export interface Localized {
    readonly cs: string;
    readonly en: string;
}

export interface SketchContext {
    /** Element, do kterého se sketch vykresluje. Velikost canvasu ber z něj, ne z okna. */
    readonly container: HTMLElement;
    /** Live values of `entry.controls`, keyed like the controls. They change while the sketch runs, so read them in p.draw. */
    readonly params: Readonly<Record<string, string>>;
    /** Handlers of `entry.actions`, keyed like the actions. The sketch assigns them (usually in the body of the sketch), the buttons in the left column call them. */
    readonly actions: Record<string, () => void | Promise<void>>;
}

/** Button at the top of the left column of the sketch detail, the sketch provides what it does via `ctx.actions` */
export interface Action {
    readonly label: Localized;
    /** Actions with the same section are shown together under its heading, between two lines. Without it they stay at the very top. */
    readonly section?: Localized;
}

/** Color control in the left column of the sketch detail, value is a hex color like `#ffffff`. */
export interface ColorControl {
    readonly type: 'color';
    readonly label: Localized;
    readonly default: string;
}

/** Slider in the left column of the sketch detail, it snaps to every `step` between `min` and `max`. The value is a number as a string. */
export interface SliderControl {
    readonly type: 'slider';
    readonly label: Localized;
    readonly min: number;
    readonly max: number;
    readonly step: number;
    readonly default: number;
}

/**
 * Brush in the left column of the sketch detail: a size slider and a choice of shape, both with a preview
 * drawn from the current tile size. The value is `<round|square>-<size in tiles>`, see playground/lib/brush.ts.
 */
export interface BrushControl {
    readonly type: 'brush';
    readonly label: Localized;
    readonly minSize: number;
    readonly maxSize: number;
    readonly default: string;
}

export type Control = ColorControl | SliderControl | BrushControl;

/** p5 sketch v instance módu — místo globálních funkcí přiřazuje `p.setup`, `p.draw`, … */
export type Sketch = (p: p5, ctx: SketchContext) => void;

export interface PlaygroundEntry {
    /** Část URL: /playground/<slug> */
    readonly slug: string;
    readonly title: Localized;
    /** Náhled v mřížce na /playground, absolutní cesta do /public. Bez něj se v mřížce ukáže ikona code.svg. */
    readonly cover?: string;
    /** Controls shown in the left column of the detail, their values reach the sketch as `ctx.params` */
    readonly controls?: Readonly<Record<string, Control>>;
    /** Buttons shown above the controls, keyed by the name the sketch registers its handler under in `ctx.actions` */
    readonly actions?: Readonly<Record<string, Action>>;
    readonly load: () => Promise<{ default: Sketch }>;
}

export const defaultParams = (entry: PlaygroundEntry): Record<string, string> =>
    Object.fromEntries(Object.entries(entry.controls ?? {}).map(([key, control]) => [key, String(control.default)]));
