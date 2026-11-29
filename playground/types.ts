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
}

/** Color control in the left column of the sketch detail, value is a hex color like `#ffffff`. */
export interface ColorControl {
    readonly type: 'color';
    readonly label: Localized;
    readonly default: string;
}

export type Control = ColorControl;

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
    readonly load: () => Promise<{ default: Sketch }>;
}

export const defaultParams = (entry: PlaygroundEntry): Record<string, string> =>
    Object.fromEntries(Object.entries(entry.controls ?? {}).map(([key, control]) => [key, control.default]));
