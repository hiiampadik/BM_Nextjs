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
    /** Shows or hides a control declared with `hidden: true`, e.g. when only the sketch knows whether it applies. Cheap to call every frame. */
    readonly setControlVisible: (key: string, visible: boolean) => void;
    /** Handlers of the `upload` controls, keyed like the controls. The sketch assigns them, the upload box and files dropped on the page call them. */
    readonly uploads: Record<string, (files: File[]) => void | Promise<void>>;
}

/** Button at the top of the left column of the sketch detail, the sketch provides what it does via `ctx.actions` */
export interface Action {
    readonly label: Localized;
    /** Icon before the label, absolute path into /public */
    readonly icon?: string;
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
    /** Shown only while the control `key` has one of `values`, e.g. a select */
    readonly showWhen?: {
        readonly key: string;
        readonly values: readonly string[];
    };
}

/** Dropdown in the left column of the sketch detail. The value is a key of `options`, they are listed in their order. */
export interface SelectControl {
    readonly type: 'select';
    readonly label: Localized;
    readonly options: Readonly<Record<string, Localized>>;
    readonly default: string;
}

/**
 * Choice of the tile ratio in the left column of the sketch detail: one segment per option, each with a preview
 * of the tile and the ratio written as width:height. The value is the ratio as a string, see playground/lib/grid.ts.
 */
export interface RatioControl {
    readonly type: 'ratio';
    readonly label: Localized;
    readonly options: readonly number[];
    readonly default: number;
}

/** Checkbox after the top actions (those without a section) and the toggles, drawn as a toggle button. The value is `'true'` or `'false'`. */
export interface CheckboxControl {
    readonly type: 'checkbox';
    readonly label: Localized;
    /** Icon before the label, absolute path into /public */
    readonly icon?: string;
    readonly default: boolean;
}

/** Button after the top actions (those without a section) that stays pressed until clicked again. The value is `'true'` or `'false'`. */
export interface ToggleControl {
    readonly type: 'toggle';
    readonly label: Localized;
    /** Icon before the label, absolute path into /public */
    readonly icon?: string;
    readonly default: boolean;
}

/**
 * Box with X and Y axes and a draggable dot, shown under the row of the top actions.
 * The value is `<x>,<y>`, both from -1 to 1, x grows to the right and y down.
 */
export interface PadControl {
    readonly type: 'pad';
    readonly label: Localized;
    readonly default: string;
    /** Key of a checkbox control – the pad is shown only while it is checked */
    readonly showWhen?: string;
    /** Hidden until the sketch shows it through `ctx.setControlVisible` */
    readonly hidden?: boolean;
}

/**
 * Box for adding images in the left column of the sketch detail – click to pick files or drop them on it.
 * Files dropped anywhere on the page go to it too. It has no value, the files reach the sketch through `ctx.uploads[key]`.
 */
export interface UploadControl {
    readonly type: 'upload';
    readonly label: Localized;
    /** Text inside the box */
    readonly hint: Localized;
    /** `accept` of the file input, e.g. `image/*` */
    readonly accept: string;
    /** Key of a select control whose current option is named while files are dragged over the page, e.g. the target layer */
    readonly target?: string;
}

export type Control = ColorControl | SliderControl | SelectControl | RatioControl | CheckboxControl | ToggleControl | PadControl | UploadControl;

/** p5 sketch v instance módu — místo globálních funkcí přiřazuje `p.setup`, `p.draw`, … */
export type Sketch = (p: p5, ctx: SketchContext) => void;

/**
 * Sketch without p5 (e.g. three.js or plain WebGL): it builds its own canvas in `ctx.container`
 * and returns a function that stops it and removes everything it created.
 */
export type DomSketch = (ctx: SketchContext) => () => void;

interface EntryBase {
    /** Část URL: /playground/<slug> */
    readonly slug: string;
    readonly title: Localized;
    /** Náhled v mřížce na /playground, absolutní cesta do /public. Bez něj se v mřížce ukáže ikona code.svg. */
    readonly cover?: string;
    /** Controls shown in the left column of the detail, their values reach the sketch as `ctx.params` */
    readonly controls?: Readonly<Record<string, Control>>;
    /** Buttons shown above the controls, keyed by the name the sketch registers its handler under in `ctx.actions` */
    readonly actions?: Readonly<Record<string, Action>>;
}

interface P5Entry extends EntryBase {
    /** p5 by default */
    readonly runtime?: 'p5';
    readonly load: () => Promise<{ default: Sketch }>;
}

interface DomEntry extends EntryBase {
    readonly runtime: 'dom';
    readonly load: () => Promise<{ default: DomSketch }>;
}

export type PlaygroundEntry = P5Entry | DomEntry;

export const defaultParams = (entry: PlaygroundEntry): Record<string, string> =>
    Object.fromEntries(Object.entries(entry.controls ?? {}).flatMap(([key, control]) =>
        control.type === 'upload' ? [] : [[key, String(control.default)]]));
