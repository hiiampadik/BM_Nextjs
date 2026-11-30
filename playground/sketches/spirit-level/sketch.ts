import type {Sketch} from '../../types';
import {createDeviceOrientation, LABEL_FONT} from '../../lib/sensors';
import {tileDimensions} from '../../lib/grid';
import {brushOffsets, parseBrush} from '../../lib/brush';
import {copySvg, downloadSvg} from '../../lib/svg';

// Below this tilt the animation stands still, so a device lying on a table or held in hand doesn't flow
const MIN_TILT = 5;
// From this tilt on the animation runs at its fastest
const MAX_TILT = 45;
// Time between two animation steps at MIN_TILT and at MAX_TILT, in ms – the steeper, the faster it flows
const SLOWEST_STEP = 1000;
const FASTEST_STEP = 80;
// Every copy keeps this fraction of the color of its source, so the trail darkens with the distance in visible steps
const DARKEN = 0.6;
// A copy whose brightest channel would fall below this counts as black and is not placed, so the trail ends
const BLACK = 20;

interface Tilt {
    readonly x: number;
    readonly y: number;
}

/** `#rrggbb` (or the short `#rgb` the hex input allows) with every channel multiplied by `factor`, null once it is black */
const darken = (color: string, factor: number): string | null => {
    const hex = color.length === 4 ? [...color.slice(1)].map((digit) => digit + digit).join('') : color.slice(1);
    const channels = [0, 2, 4].map((start) => Math.round(parseInt(hex.slice(start, start + 2), 16) * factor));
    if (Math.max(...channels) < BLACK) {
        return null;
    }
    return '#' + channels.map((channel) => channel.toString(16).padStart(2, '0')).join('');
};

/** One of the 8 directions (dx, dy in tiles) closest to the tilt, null below MIN_TILT */
const tiltDirection = ({x, y}: Tilt): { dx: number, dy: number } | null => {
    if (Math.hypot(x, y) < MIN_TILT) {
        return null;
    }
    const angle = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * (Math.PI / 4);
    return {dx: Math.round(Math.cos(angle)), dy: Math.round(Math.sin(angle))};
};

/** Time between two animation steps for the tilt, from SLOWEST_STEP at MIN_TILT to FASTEST_STEP at MAX_TILT */
const stepInterval = ({x, y}: Tilt): number => {
    const steepness = Math.min(1, Math.max(0, (Math.hypot(x, y) - MIN_TILT) / (MAX_TILT - MIN_TILT)));
    return SLOWEST_STEP + (FASTEST_STEP - SLOWEST_STEP) * steepness;
};

/** Value of the tilt pad (`<x>,<y>` from -1 to 1) in degrees, the edge of the pad is MAX_TILT */
const padTilt = (value: string): Tilt => {
    const [x, y] = value.split(',').map(Number);
    return {x: (x || 0) * MAX_TILT, y: (y || 0) * MAX_TILT};
};

const sketch: Sketch = (p, {container, params, actions, setControlVisible}) => {
    const orientation = createDeviceOrientation(p);

    // Painted tiles keyed by "column,row", the value is the color at the time of painting.
    // They stay in their cells, so changing the tile size scales the drawing from the top left corner.
    // Cells outside the canvas stay stored and come back when the tiles get smaller again.
    const painted = new Map<string, { column: number, row: number, color: string }>();

    // Tiles keep their size, so the last column and row are cut off by the canvas edge.
    // The ratio slider shrinks the width (left) or the height (right), anything but 1 breaks the 1:1 ratio.
    const grid = () => {
        const {tileWidth, tileHeight} = tileDimensions(params);
        return {tileWidth, tileHeight, columns: Math.ceil(p.width / tileWidth), rows: Math.ceil(p.height / tileHeight)};
    };

    const paintTile = (x: number, y: number) => {
        const {tileWidth, tileHeight, columns, rows} = grid();
        const column = Math.floor(x / tileWidth);
        const row = Math.floor(y / tileHeight);
        for (const {dx, dy} of brushOffsets(parseBrush(params.brush))) {
            const brushColumn = column + dx;
            const brushRow = row + dy;
            if (brushColumn >= 0 && brushColumn < columns && brushRow >= 0 && brushRow < rows) {
                painted.set(`${brushColumn},${brushRow}`, {column: brushColumn, row: brushRow, color: params.color});
            }
        }
    };

    // Only the painted tiles, no grid. Tiles are clipped by the canvas edge, those outside of it are left out.
    const toSvg = () => {
        const {tileWidth, tileHeight} = grid();
        const number = (value: number) => Number(value.toFixed(2));
        const rects: string[] = [];
        for (const {column, row, color} of painted.values()) {
            const x = column * tileWidth;
            const y = row * tileHeight;
            if (x < p.width && y < p.height) {
                rects.push(`<rect x="${number(x)}" y="${number(y)}" width="${number(Math.min(tileWidth, p.width - x))}" height="${number(Math.min(tileHeight, p.height - y))}" fill="${color}"/>`);
            }
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${p.width}" height="${p.height}" viewBox="0 0 ${p.width} ${p.height}" shape-rendering="crispEdges">\n${rects.join('\n')}\n</svg>\n`;
    };

    actions.clear = () => painted.clear();

    // Copies all tiles one cell in the direction of the tilt (downhill: x > 0 is the right edge down,
    // y > 0 the bottom edge), but only onto empty cells inside the canvas, so the drawing leaves a trail
    const animationStep = (direction: { dx: number, dy: number }) => {
        const {columns, rows} = grid();
        for (const {column, row, color} of [...painted.values()]) {
            const targetColumn = column + direction.dx;
            const targetRow = row + direction.dy;
            const key = `${targetColumn},${targetRow}`;
            if (targetColumn < 0 || targetColumn >= columns || targetRow < 0 || targetRow >= rows || painted.has(key)) {
                continue;
            }
            const darker = darken(color, DARKEN);
            if (darker) {
                painted.set(key, {column: targetColumn, row: targetRow, color: darker});
            }
        }
    };

    // Fraction of the interval to the next animation step, it grows with the time and its speed follows the tilt
    let stepProgress = 0;

    actions.download = () => downloadSvg(toSvg(), 'spirit-level.svg');

    actions.copy = () => copySvg(toSvg());

    // A fast stroke skips mouse events, so the gap between two positions is filled in steps
    const paintLine = (x0: number, y0: number, x1: number, y1: number) => {
        const {tileWidth, tileHeight} = grid();
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (Math.min(tileWidth, tileHeight) / 2)));
        for (let i = 0; i <= steps; i++) {
            paintTile(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps);
        }
    };

    // p5 maps touch to the mouse handlers, so these cover mouse, touch and pen.
    // They fire for the whole window, so a stroke counts only when it started on the canvas.
    // Alternative: native `pointerdown`/`pointermove` listeners on the canvas element with `setPointerCapture`.
    // That needs no bounds check and keeps the stroke when the pointer leaves the canvas, at the cost of leaving the p5 idiom.
    let painting = false;

    p.mousePressed = () => {
        // The tap on the play icon (iOS asks for permission on it) must not paint a tile
        painting = orientation.permission === 'granted'
            && p.mouseX >= 0 && p.mouseX < p.width && p.mouseY >= 0 && p.mouseY < p.height;
        if (painting) {
            paintTile(p.mouseX, p.mouseY);
            // Returning false calls preventDefault
            return false;
        }
    };

    p.mouseDragged = () => {
        if (painting) {
            paintLine(p.pmouseX, p.pmouseY, p.mouseX, p.mouseY);
            return false;
        }
    };

    p.mouseReleased = () => {
        painting = false;
    };

    p.setup = async () => {
        const canvas = p.createCanvas(container.clientWidth, container.clientHeight);
        // Without this the browser scrolls the page instead of delivering touch moves
        canvas.elt.style.touchAction = 'none';
        await orientation.setup(canvas);

        p.textAlign(p.CENTER, p.CENTER);
        p.textFont(LABEL_FONT);
        p.textWeight(500);
        p.textSize(14);
    };

    p.draw = () => {
        p.background(0);
        if (orientation.drawState()) {
            return;
        }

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
                animationStep(direction);
            }
        } else {
            stepProgress = 0;
        }

        const {tileWidth, tileHeight} = grid();

        p.noStroke();
        for (const {column, row, color} of painted.values()) {
            p.fill(color);
            p.rect(column * tileWidth, row * tileHeight, tileWidth, tileHeight);
        }

        // Instead of grid lines only a dot on every inner intersection
        p.stroke(100, 80);
        p.strokeWeight(2);
        for (let xStep = tileWidth; xStep < p.width; xStep += tileWidth) {
            for (let yStep = tileHeight; yStep < p.height; yStep += tileHeight) {
                p.point(xStep, yStep);
            }
        }
    };

    p.windowResized = () => {
        p.resizeCanvas(container.clientWidth, container.clientHeight);
    };
};

export default sketch;
