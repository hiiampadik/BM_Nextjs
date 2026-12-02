import type {Sketch} from '../../types';
import {createDeviceOrientation, LABEL_FONT} from '../../lib/sensors';
import {tileDimensions} from '../../lib/grid';
import {copySvg, downloadSvg} from '../../lib/svg';
import {downloadPng} from '../../lib/png';
import {timestampedName} from '../../lib/filename';

// Below this tilt the animation stands still, so a device lying on a table or held in hand doesn't flow
const MIN_TILT = 5;
// From this tilt on the animation runs at its fastest
const MAX_TILT = 45;
// Time between two animation steps at MIN_TILT and at MAX_TILT, in ms – the steeper, the faster it flows
const SLOWEST_STEP = 200;
const FASTEST_STEP = 16;
// How many tiles in a row every shade of the trail takes at MIN_TILT – the steeper, the longer the trail,
// up to the `mostRepeats` control at MAX_TILT
const FEWEST_REPEATS = 1;
// Up to these tile sizes the dot grid shows only every second and every fourth intersection, so it doesn't get too dense
const SPARSE_DOTS_TILE_SIZE = 11;
const SPARSEST_DOTS_TILE_SIZE = 5;

// About this tool, written into the downloaded files. ASCII only, PNG text chunks are Latin-1.
const TOOL_TITLE = 'Sketch_01';
const TOOL_DESCRIPTION = 'Sketch_01, a p5.js sketch in the playground of Bronislav Musil';
const TOOL_URL = 'https://www.bronislavmusil.com/playground/sketch_01';

interface Tilt {
    readonly x: number;
    readonly y: number;
}

/** `#rrggbb` (or the short `#rgb` the hex input allows) as hue (0–360), saturation and lightness (0–1) */
const hexToHsl = (color: string): { h: number, s: number, l: number } => {
    const hex = color.length === 4 ? [...color.slice(1)].map((digit) => digit + digit).join('') : color.slice(1);
    const [r, g, b] = [0, 2, 4].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const chroma = max - min;
    if (chroma === 0) {
        return {h: 0, s: 0, l};
    }
    const s = chroma / (1 - Math.abs(2 * l - 1));
    const h = max === r ? ((g - b) / chroma + 6) % 6 : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
    return {h: h * 60, s, l};
};

const hslToHex = ({h, s, l}: { h: number, s: number, l: number }): string => {
    const channel = (n: number) => {
        const k = (n + h / 30) % 12;
        const value = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
        return Math.round(value * 255).toString(16).padStart(2, '0');
    };
    return '#' + channel(0) + channel(8) + channel(4);
};

/**
 * Colors of the trail of the painted color for the `shadeMode` control, the first one is the color itself.
 * `lighten` and `darken` split the interval from the color to white or black (in HSL lightness) into `parts`
 * and go through the shades on the inner splits, so the trail ends before white or black.
 * `complementary` switches once to the opposite hue (the same color for greys, they have no hue).
 */
const shadesOf = (color: string, mode: string, parts: number): string[] => {
    const {h, s, l} = hexToHsl(color);
    if (mode === 'complementary') {
        return [color, hslToHex({h: (h + 180) % 360, s, l})];
    }
    const target = mode === 'darken' ? 0 : 1;
    return [color, ...Array.from({length: parts - 1}, (_, i) => hslToHex({h, s, l: l + (target - l) * (i + 1) / parts}))];
};

/** One of the 8 directions (dx, dy in tiles) closest to the tilt, null below MIN_TILT */
const tiltDirection = ({x, y}: Tilt): { dx: number, dy: number } | null => {
    if (Math.hypot(x, y) < MIN_TILT) {
        return null;
    }
    const angle = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * (Math.PI / 4);
    return {dx: Math.round(Math.cos(angle)), dy: Math.round(Math.sin(angle))};
};

/** 0 at MIN_TILT and below, 1 at MAX_TILT and above */
const steepness = ({x, y}: Tilt): number => Math.min(1, Math.max(0, (Math.hypot(x, y) - MIN_TILT) / (MAX_TILT - MIN_TILT)));

/** Time between two animation steps for the tilt, from SLOWEST_STEP at MIN_TILT to FASTEST_STEP at MAX_TILT */
const stepInterval = (tilt: Tilt): number => SLOWEST_STEP + (FASTEST_STEP - SLOWEST_STEP) * steepness(tilt);

/** Tiles in a row of one shade for the tilt, from FEWEST_REPEATS at MIN_TILT to `mostRepeats` at MAX_TILT */
const shadeRepeats = (tilt: Tilt, mostRepeats: number): number => Math.round(FEWEST_REPEATS + (mostRepeats - FEWEST_REPEATS) * steepness(tilt));

/**
 * Tiles the square brush of `size` × `size` tiles covers, as offsets from the tile under the pointer
 * (which is the center for an odd size, for an even one the block reaches further right and down)
 */
const brushOffsets = (size: number): { dx: number, dy: number }[] => {
    const start = Math.floor((size - 1) / 2);
    return Array.from({length: size * size}, (_, i) => ({dx: i % size - start, dy: Math.floor(i / size) - start}));
};

/** Value of the tilt pad (`<x>,<y>` from -1 to 1) in degrees, the edge of the pad is MAX_TILT */
const padTilt = (value: string): Tilt => {
    const [x, y] = value.split(',').map(Number);
    return {x: (x || 0) * MAX_TILT, y: (y || 0) * MAX_TILT};
};

const sketch: Sketch = (p, {container, params, actions, setControlVisible}) => {
    const orientation = createDeviceOrientation(p);

    // Shades of every painted color and trail setting, computed once and shared by its tiles
    const shadeCache = new Map<string, string[]>();
    const cachedShades = () => {
        const {color, shadeMode} = params;
        // Complementary trails don't use the shade count, so changing it doesn't split them
        const parts = shadeMode === 'complementary' ? 0 : Number(params.shadeParts);
        const key = `${color},${shadeMode},${parts}`;
        let shades = shadeCache.get(key);
        if (!shades) {
            shades = shadesOf(color, shadeMode, parts);
            shadeCache.set(key, shades);
        }
        return shades;
    };

    // Painted tiles keyed by "column,row". `shades` come from the color and trail setting at the time of painting, `shade` is the index
    // of the one shown and `repeat` counts the tiles of that shade before this one in the trail.
    // `byHand` marks tiles painted with the pointer, the rest are copies made by the animation.
    // They stay in their cells, so changing the tile size scales the drawing from the top left corner.
    // Cells outside the canvas (also left of or above it, after moving the drawing) stay stored and come back
    // when the tiles get smaller again or the drawing is moved back.
    const painted = new Map<string, { column: number, row: number, shades: string[], shade: number, repeat: number, byHand: boolean }>();

    // Tiles keep their size, so the last column and row are cut off by the canvas edge.
    // The ratio choice halves the width (1:2) or the height (2:1).
    const grid = () => {
        const {tileWidth, tileHeight} = tileDimensions(params);
        return {tileWidth, tileHeight, columns: Math.ceil(p.width / tileWidth), rows: Math.ceil(p.height / tileHeight)};
    };

    const paintTile = (x: number, y: number) => {
        const {tileWidth, tileHeight, columns, rows} = grid();
        const column = Math.floor(x / tileWidth);
        const row = Math.floor(y / tileHeight);
        for (const {dx, dy} of brushOffsets(Number(params.brushSize))) {
            const brushColumn = column + dx;
            const brushRow = row + dy;
            if (brushColumn >= 0 && brushColumn < columns && brushRow >= 0 && brushRow < rows) {
                painted.set(`${brushColumn},${brushRow}`, {column: brushColumn, row: brushRow, shades: cachedShades(), shade: 0, repeat: 0, byHand: true});
            }
        }
    };

    // Only the painted tiles, no grid. Tiles are clipped by the canvas edge, those outside of it are left out.
    // The title, description and Dublin Core metadata tell what made the file and when.
    const toSvg = (date: Date) => {
        const {tileWidth, tileHeight} = grid();
        const number = (value: number) => Number(value.toFixed(2));
        const rects: string[] = [];
        for (const {column, row, shades, shade} of painted.values()) {
            const left = Math.max(0, column * tileWidth);
            const top = Math.max(0, row * tileHeight);
            const right = Math.min(p.width, (column + 1) * tileWidth);
            const bottom = Math.min(p.height, (row + 1) * tileHeight);
            if (right > left && bottom > top) {
                rects.push(`<rect x="${number(left)}" y="${number(top)}" width="${number(right - left)}" height="${number(bottom - top)}" fill="${shades[shade]}"/>`);
            }
        }
        const metadata = [
            `<title>${TOOL_TITLE}</title>`,
            `<desc>Created with ${TOOL_DESCRIPTION}, ${TOOL_URL}</desc>`,
            '<metadata>',
            '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:dc="http://purl.org/dc/elements/1.1/">',
            '<rdf:Description rdf:about="">',
            `<dc:title>${TOOL_TITLE}</dc:title>`,
            `<dc:description>Created with ${TOOL_DESCRIPTION}</dc:description>`,
            `<dc:source>${TOOL_URL}</dc:source>`,
            `<dc:date>${date.toISOString()}</dc:date>`,
            '<dc:format>image/svg+xml</dc:format>',
            '</rdf:Description>',
            '</rdf:RDF>',
            '</metadata>',
        ];
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${p.width}" height="${p.height}" viewBox="0 0 ${p.width} ${p.height}" shape-rendering="crispEdges">\n${[...metadata, ...rects].join('\n')}\n</svg>\n`;
    };

    // Only the painted tiles on a transparent background, cropped to their bounds and clipped by the canvas edge.
    // At the pixel density of the screen, so it is as sharp as the canvas. Null when nothing is painted.
    const toPng = (): HTMLCanvasElement | null => {
        const {tileWidth, tileHeight} = grid();
        const density = p.pixelDensity();
        // Edges rounded to whole pixels, so neighbouring tiles of a fractional size leave no seam between them
        const edge = (value: number) => Math.round(value * density);
        const tiles = [...painted.values()]
            .map(({column, row, shades, shade}) => ({
                left: edge(Math.max(0, column * tileWidth)),
                top: edge(Math.max(0, row * tileHeight)),
                right: edge(Math.min((column + 1) * tileWidth, p.width)),
                bottom: edge(Math.min((row + 1) * tileHeight, p.height)),
                color: shades[shade],
            }))
            .filter(({left, top, right, bottom}) => right > left && bottom > top);
        if (tiles.length === 0) {
            return null;
        }
        // A loop, not Math.min(...), which runs out of arguments with tens of thousands of small tiles
        const bounds = {left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity};
        for (const tile of tiles) {
            bounds.left = Math.min(bounds.left, tile.left);
            bounds.top = Math.min(bounds.top, tile.top);
            bounds.right = Math.max(bounds.right, tile.right);
            bounds.bottom = Math.max(bounds.bottom, tile.bottom);
        }
        const {left, top} = bounds;
        const image = document.createElement('canvas');
        image.width = bounds.right - left;
        image.height = bounds.bottom - top;
        const context = image.getContext('2d')!;
        for (const tile of tiles) {
            context.fillStyle = tile.color;
            context.fillRect(tile.left - left, tile.top - top, tile.right - tile.left, tile.bottom - tile.top);
        }
        return image;
    };

    actions.clear = () => painted.clear();

    // Copies all tiles one cell in the direction of the tilt (downhill: x > 0 is the right edge down,
    // y > 0 the bottom edge), onto cells inside the canvas, so the drawing leaves a trail.
    // Every shade takes `repeats` tiles in a row, then the next one follows. After the last the trail ends.
    // A trail overwrites copies of other colors in its way, so the color upstream wins. Tiles of its own color stay,
    // otherwise every tile would be replaced by a shifted copy of its neighbour and the painting would fade away.
    // Tiles painted by hand stay too, so a new color painted into a trail holds and flows on from there.
    const animationStep = (direction: { dx: number, dy: number }, repeats: number) => {
        const {columns, rows} = grid();
        for (const {column, row, shades, shade, repeat} of [...painted.values()]) {
            const targetColumn = column + direction.dx;
            const targetRow = row + direction.dy;
            const key = `${targetColumn},${targetRow}`;
            const target = painted.get(key);
            // The shades are shared per color and trail setting (cachedShades), so the same array means the same color
            if (targetColumn < 0 || targetColumn >= columns || targetRow < 0 || targetRow >= rows || target?.byHand || target?.shades === shades) {
                continue;
            }
            const next = repeat + 1 < repeats ? {shade, repeat: repeat + 1} : {shade: shade + 1, repeat: 0};
            if (next.shade < shades.length) {
                painted.set(key, {column: targetColumn, row: targetRow, shades, ...next, byHand: false});
            }
        }
    };

    // Fraction of the interval to the next animation step, it grows with the time and its speed follows the tilt
    let stepProgress = 0;

    // Downloads are named by the time they were made, e.g. sketch_01_2026-12-02_14-05-09.svg
    actions.download = () => {
        const date = new Date();
        downloadSvg(toSvg(date), `${timestampedName('sketch_01', date)}.svg`);
    };

    actions.copy = () => copySvg(toSvg(new Date()));

    actions.downloadPng = async () => {
        const image = toPng();
        if (image) {
            const date = new Date();
            await downloadPng(image, `${timestampedName('sketch_01', date)}.png`, {
                'Title': TOOL_TITLE,
                'Description': `Created with ${TOOL_DESCRIPTION}`,
                'Software': TOOL_DESCRIPTION,
                'Source': TOOL_URL,
                'Creation Time': date.toUTCString(),
            });
        }
    };

    // A fast stroke skips mouse events, so the gap between two positions is filled in steps
    const paintLine = (x0: number, y0: number, x1: number, y1: number) => {
        const {tileWidth, tileHeight} = grid();
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (Math.min(tileWidth, tileHeight) / 2)));
        for (let i = 0; i <= steps; i++) {
            paintTile(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps);
        }
    };

    // p5 maps touch to the mouse handlers, so these cover mouse, touch and pen.
    // They fire for the whole window, so a stroke counts only when it started on the canvas itself –
    // the bounds alone are not enough, the button that shows the panel lies over the canvas.
    // Alternative: native `pointerdown`/`pointermove` listeners on the canvas element with `setPointerCapture`.
    // That needs no bounds check and keeps the stroke when the pointer leaves the canvas, at the cost of leaving the p5 idiom.
    // With the `move` toggle on, a stroke moves the whole drawing instead of painting
    let painting = false;
    // Pointer at the press and the tiles the drawing has moved by since then
    let moving: { x: number, y: number, columns: number, rows: number } | null = null;
    let canvasElement: HTMLCanvasElement | null = null;

    // The drawing follows the pointer in whole tiles, the tiles keep their colors and place in the trail
    const moveDrawing = () => {
        if (!moving) {
            return;
        }
        const {tileWidth, tileHeight} = grid();
        const columns = Math.round((p.mouseX - moving.x) / tileWidth) - moving.columns;
        const rows = Math.round((p.mouseY - moving.y) / tileHeight) - moving.rows;
        if (columns === 0 && rows === 0) {
            return;
        }
        const tiles = [...painted.values()];
        painted.clear();
        for (const tile of tiles) {
            const column = tile.column + columns;
            const row = tile.row + rows;
            painted.set(`${column},${row}`, {...tile, column, row});
        }
        moving.columns += columns;
        moving.rows += rows;
    };

    p.mousePressed = (event?: MouseEvent) => {
        painting = false;
        moving = null;
        // The tap on the play icon (iOS asks for permission on it) must not paint a tile
        const onCanvas = orientation.permission === 'granted' && event?.target === canvasElement
            && p.mouseX >= 0 && p.mouseX < p.width && p.mouseY >= 0 && p.mouseY < p.height;
        if (!onCanvas) {
            return;
        }
        if (params.move === 'true') {
            moving = {x: p.mouseX, y: p.mouseY, columns: 0, rows: 0};
        } else {
            painting = true;
            paintTile(p.mouseX, p.mouseY);
        }
        // Returning false calls preventDefault
        return false;
    };

    p.mouseDragged = () => {
        if (moving) {
            moveDrawing();
            return false;
        }
        if (painting) {
            paintLine(p.pmouseX, p.pmouseY, p.mouseX, p.mouseY);
            return false;
        }
    };

    p.mouseReleased = () => {
        painting = false;
        moving = null;
    };

    p.setup = async () => {
        const canvas = p.createCanvas(container.clientWidth, container.clientHeight);
        canvasElement = canvas.elt;
        // Without this the browser scrolls the page instead of delivering touch moves
        canvas.elt.style.touchAction = 'none';
        await orientation.setup(canvas);

        p.textAlign(p.CENTER, p.CENTER);
        p.textFont(LABEL_FONT);
        p.textWeight(500);
        p.textSize(14);
    };

    p.draw = () => {
        // The permission and sensor screens draw in white, so they keep the black background
        p.background(0);
        if (orientation.drawState()) {
            return;
        }
        p.background(params.background);
        canvasElement!.style.cursor = params.move === 'true' ? (moving ? 'grabbing' : 'grab') : '';

        // Without a real sensor the tilt comes from the pad in the panel – the pointer over the canvas paints
        const fromPointer = orientation.source === 'pointer';
        setControlVisible('tilt', fromPointer);
        const tilt = fromPointer ? padTilt(params.tilt) : orientation.value!;
        const direction = params.animate === 'true' ? tiltDirection(tilt) : null;
        if (direction) {
            // At most one step per frame, a slow frame doesn't make the trail jump
            stepProgress = Math.min(1, stepProgress + p.deltaTime / stepInterval(tilt));
            if (stepProgress >= 1) {
                stepProgress = 0;
                animationStep(direction, shadeRepeats(tilt, Number(params.mostRepeats)));
            }
        } else {
            stepProgress = 0;
        }

        const {tileWidth, tileHeight} = grid();

        // Instead of grid lines only a dot on every inner intersection, on small tiles on every second or fourth one
        if (params.grid === 'true') {
            const tileSize = Number(params.tileSize);
            const dotSpacing = tileSize <= SPARSEST_DOTS_TILE_SIZE ? 4 : tileSize <= SPARSE_DOTS_TILE_SIZE ? 2 : 1;
            // White dots on a dark background, black ones on a light one
            p.stroke(hexToHsl(params.background).l > 0.5 ? 0 : 255, 30);
            p.strokeWeight(2);
            for (let xStep = tileWidth * dotSpacing; xStep < p.width; xStep += tileWidth * dotSpacing) {
                for (let yStep = tileHeight * dotSpacing; yStep < p.height; yStep += tileHeight * dotSpacing) {
                    p.point(xStep, yStep);
                }
            }
        }

        p.noStroke();
        for (const {column, row, shades, shade} of painted.values()) {
            p.fill(shades[shade]);
            p.rect(column * tileWidth, row * tileHeight, tileWidth, tileHeight);
        }

    };

    p.windowResized = () => {
        p.resizeCanvas(container.clientWidth, container.clientHeight);
    };
};

export default sketch;
