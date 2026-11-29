import type p5 from 'p5';

export interface Localized {
    readonly cs: string;
    readonly en: string;
}

export interface SketchContext {
    /** Element, do kterého se sketch vykresluje. Velikost canvasu ber z něj, ne z okna. */
    readonly container: HTMLElement;
}

/** p5 sketch v instance módu — místo globálních funkcí přiřazuje `p.setup`, `p.draw`, … */
export type Sketch = (p: p5, ctx: SketchContext) => void;

export interface PlaygroundEntry {
    /** Část URL: /playground/<slug> */
    readonly slug: string;
    readonly title: Localized;
    readonly description: Localized;
    readonly year: number;
    /** Náhled v mřížce na /playground, absolutní cesta do /public. Bez něj se v mřížce ukáže ikona code.svg. */
    readonly cover?: string;
    readonly load: () => Promise<{ default: Sketch }>;
}
