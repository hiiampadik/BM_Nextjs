import type {Sketch} from '../../types';
import {createDeviceOrientation, LABEL_FONT} from '../../lib/sensors';
import {tileDimensions} from '../../lib/grid';
import {brushOffsets, parseBrush} from '../../lib/brush';
import {copySvg, downloadSvg} from '../../lib/svg';

// Tilt at which the bubble reaches the edge of the vial
const MAX_TILT = 45;
// Within this tilt the device counts as level
const LEVEL_TOLERANCE = 1;

const sketch: Sketch = (p, {container, params, actions}) => {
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

        const {tileWidth, tileHeight} = grid();

        p.noStroke();
        for (const {column, row, color} of painted.values()) {
            p.fill(color);
            p.rect(column * tileWidth, row * tileHeight, tileWidth, tileHeight);
        }

        p.noFill();
        p.stroke(30);
        p.strokeWeight(1);
        for (let xStep = tileWidth; xStep < p.width; xStep += tileWidth) {
            p.line(xStep, 0, xStep, p.height);
        }
        for (let yStep = tileHeight; yStep < p.height; yStep += tileHeight) {
            p.line(0, yStep, p.width, yStep);
        }
    };

    p.windowResized = () => {
        p.resizeCanvas(container.clientWidth, container.clientHeight);
    };
};

export default sketch;
