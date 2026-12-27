import * as THREE from 'three';

/*
 * Strips of images extruded pixel by pixel. A strip is either bent into a wall of a cylinder (`ringBend`) or laid
 * straight along the X axis (`straightBend`). The face of the image is at the outer depth, the extrusion goes towards
 * the inner one – the axis of the ring, or back (-Z) for a straight strip. The walls of the extrusion carry the colors
 * of the edge pixels, so they look like streaks of the outline. Nearest filtering keeps the pixels.
 */

export const TAU = Math.PI * 2;

// Pixels with at least this alpha are solid, the rest is see-through (the same limit as alphaTest 0.5)
export const SOLID_ALPHA = 128;
// Brightness of the walls of the extrusion against the face of the image, so the depth reads without lights
const SHADE_TOP = 0.9;
const SHADE_SIDE = 0.65;
const SHADE_BOTTOM = 0.45;
// Faces between the blocks of the extrusion that sit at different heights: the ones towards the viewer and the ones away from him
const SHADE_STEP_FRONT = 0.8;
const SHADE_STEP_BACK = 0.55;

// sRGB byte → linear value, vertex colors are linear while the image texture is decoded as sRGB
const SRGB_TO_LINEAR = Array.from({length: 256}, (_, byte) => {
    const value = byte / 255;
    return value < 0.04045 ? value * 0.0773993808 : Math.pow(value * 0.9478672986 + 0.0521327014, 2.4);
});

/** Point of the scene for a depth (radius of the ring, Z of a straight strip), a column of the strip (may be fractional) and a height */
export type Bend = (depth: number, column: number, y: number) => readonly [number, number, number];

/** The strip of `columns` wraps once around the axis, its column 0 faces +Z */
export const ringBend = (columns: number): Bend => (depth, column, y) => {
    const angle = column * TAU / columns;
    return [depth * Math.sin(angle), y, depth * Math.cos(angle)];
};

/** The strip of `columns` lies along X centered on 0, one column is one unit, its face looks towards +Z */
export const straightBend = (columns: number): Bend => (depth, column, y) => [column - columns / 2, y, depth];

export const createStrip = (width: number, height: number): CanvasRenderingContext2D => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', {willReadFrequently: true})!;
    // Scaled without smoothing, every source pixel stays a sharp block
    context.imageSmoothingEnabled = false;
    return context;
};

/** Draws the image at `x` and `y` of the strip, the part over its right end continues from the left one */
export const drawWrapped = (context: CanvasRenderingContext2D, image: CanvasImageSource, x: number, y: number, width: number, height: number) => {
    const stripWidth = context.canvas.width;
    const left = ((Math.round(x) % stripWidth) + stripWidth) % stripWidth;
    // The copy at `left` and the ones shifted by whole strips to the left, as long as they reach into the strip
    for (let copy = left; copy + width > 0; copy -= stripWidth) {
        context.drawImage(image, copy, y, width, height);
    }
};

/** Surface of the strip at `depth` in `segments` pieces, its texture spans it once, seen from the outside (+Z of a straight strip) */
const surfaceGeometry = (bend: Bend, depth: number, columns: number, segments: number, height: number): THREE.BufferGeometry => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let segment = 0; segment <= segments; segment++) {
        const column = segment / segments * columns;
        positions.push(...bend(depth, column, 0), ...bend(depth, column, height));
        uvs.push(segment / segments, 0, segment / segments, 1);
    }
    for (let segment = 0; segment < segments; segment++) {
        const bottom = segment * 2;
        // Counter-clockwise from outside: bottom left, bottom right, top right / bottom left, top right, top left
        indices.push(bottom, bottom + 2, bottom + 3, bottom, bottom + 3, bottom + 1);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    return geometry;
};

/** Part of the depth of the extrusion between two depths, shifted up by `lift` pixels (a whole number) */
interface DepthBlock {
    readonly outer: number;
    readonly inner: number;
    readonly lift: number;
}

/**
 * The depth of the extrusion split into blocks. Without a lift it's one. With a lift the 2nd and 3rd quarter
 * (counted from the outer face) are lifted: a ledge grows over the top of the image and a bite is taken out of the bottom,
 * so the extrusion has the profile of a tooth.
 */
const depthBlocks = (outer: number, inner: number, lift: number): DepthBlock[] => {
    if (lift === 0) {
        return [{outer, inner, lift: 0}];
    }
    const quarter = (outer - inner) / 4;
    return [
        {outer, inner: outer - quarter, lift: 0},
        {outer: outer - quarter, inner: outer - 3 * quarter, lift},
        {outer: outer - 3 * quarter, inner, lift: 0},
    ];
};

/**
 * Walls of the extrusion: for every solid pixel a quad on each side where its neighbour is see-through,
 * in every block of the depth, in the color of the pixel. Where two blocks sit at different heights, the faces
 * between them close what isn't covered by the other block. The strip wraps around, its first and last column are neighbours.
 */
const wallGeometry = (pixels: Uint8ClampedArray, columns: number, rows: number, blocks: readonly DepthBlock[], bend: Bend): THREE.BufferGeometry => {
    const positions: number[] = [];
    const colors: number[] = [];
    const solid = (column: number, row: number) =>
        row >= 0 && row < rows && pixels[(row * columns + ((column + columns) % columns)) * 4 + 3] >= SOLID_ALPHA;

    let red = 0;
    let green = 0;
    let blue = 0;
    const setColor = (column: number, row: number) => {
        const index = (row * columns + column) * 4;
        red = SRGB_TO_LINEAR[pixels[index]];
        green = SRGB_TO_LINEAR[pixels[index + 1]];
        blue = SRGB_TO_LINEAR[pixels[index + 2]];
    };
    const quad = (corners: readonly (readonly [number, number, number])[], shade: number) => {
        for (const index of [0, 1, 2, 0, 2, 3]) {
            positions.push(...bend(...corners[index]));
            colors.push(red * shade, green * shade, blue * shade);
        }
    };

    for (const {outer, inner, lift} of blocks) {
        for (let row = 0; row < rows; row++) {
            // Row 0 is the top of the image
            const top = rows - row + lift;
            const bottom = top - 1;
            for (let column = 0; column < columns; column++) {
                if (!solid(column, row)) {
                    continue;
                }
                setColor(column, row);
                const left = column;
                const right = column + 1;
                if (!solid(column, row - 1)) {
                    quad([[outer, left, top], [outer, right, top], [inner, right, top], [inner, left, top]], SHADE_TOP);
                }
                if (!solid(column, row + 1)) {
                    quad([[outer, left, bottom], [outer, right, bottom], [inner, right, bottom], [inner, left, bottom]], SHADE_BOTTOM);
                }
                if (!solid(column - 1, row)) {
                    quad([[outer, left, bottom], [outer, left, top], [inner, left, top], [inner, left, bottom]], SHADE_SIDE);
                }
                if (!solid(column + 1, row)) {
                    quad([[outer, right, bottom], [outer, right, top], [inner, right, top], [inner, right, bottom]], SHADE_SIDE);
                }
            }
        }
    }

    // Between two blocks at different heights, at the depth where they meet: a pixel of one block that has no pixel
    // of the other one at the same height shows its face there, the block towards the viewer (`near`) facing away from him
    for (let index = 1; index < blocks.length; index++) {
        const near = blocks[index - 1];
        const far = blocks[index];
        if (near.lift === far.lift) {
            continue;
        }
        const depth = near.inner;
        const face = (column: number, row: number, lift: number, shade: number) => {
            setColor(column, row);
            const bottom = rows - row - 1 + lift;
            quad([[depth, column, bottom], [depth, column + 1, bottom], [depth, column + 1, bottom + 1], [depth, column, bottom + 1]], shade);
        };
        for (let row = 0; row < rows; row++) {
            for (let column = 0; column < columns; column++) {
                // The row of the other block that is at the same height
                if (solid(column, row) && !solid(column, row + far.lift - near.lift)) {
                    face(column, row, near.lift, SHADE_STEP_BACK);
                }
                if (solid(column, row) && !solid(column, row + near.lift - far.lift)) {
                    face(column, row, far.lift, SHADE_STEP_FRONT);
                }
            }
        }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return geometry;
};

interface BandOptions {
    /** See `depthBlocks` */
    readonly lift?: number;
    /** Also the back of the extrusion, at the inner depth. Not needed when it ends at the axis of a ring. */
    readonly back?: boolean;
    /** The face is a single quad, enough for a straight strip; a ring needs one per column */
    readonly flat?: boolean;
}

/** The strip extruded from the `outer` depth to the `inner` one */
export const buildBand = (strip: CanvasRenderingContext2D, bend: Bend, outer: number, inner: number, {lift = 0, back = true, flat = false}: BandOptions = {}): THREE.Group => {
    const {width, height} = strip.canvas;
    const segments = flat ? 1 : width;
    const group = new THREE.Group();

    const texture = new THREE.CanvasTexture(strip.canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;

    group.add(new THREE.Mesh(surfaceGeometry(bend, outer, width, segments, height), new THREE.MeshBasicMaterial({map: texture, alphaTest: 0.5})));
    if (back) {
        group.add(new THREE.Mesh(
            surfaceGeometry(bend, inner, width, segments, height),
            new THREE.MeshBasicMaterial({map: texture, alphaTest: 0.5, side: THREE.BackSide}),
        ));
    }
    if (inner < outer) {
        const pixels = strip.getImageData(0, 0, width, height).data;
        group.add(new THREE.Mesh(
            wallGeometry(pixels, width, height, depthBlocks(outer, inner, lift), bend),
            new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide}),
        ));
    }
    return group;
};

/** End of a straight band cut across at one of its columns (a track end), see `buildCap` */
export interface Cap {
    /** Plane perpendicular to X at x = 0, place it at the cut */
    readonly mesh: THREE.Mesh;
    /** Fills the cut with the pixels of the column of the strip that the cut goes through */
    readonly show: (column: number) => void;
}

/**
 * Fill of the cut through a straight band extruded from `outer` to `inner` (same arguments as `buildBand`): every solid
 * pixel of the column is a quad across the whole depth in its color, shaded like the side walls, so the cut is closed
 * the same way as the top and sides. It follows the tooth of the lifted blocks.
 */
export const buildCap = (strip: CanvasRenderingContext2D, outer: number, inner: number, lift = 0): Cap => {
    const {width, height} = strip.canvas;
    const pixels = strip.getImageData(0, 0, width, height).data;
    const blocks = depthBlocks(outer, inner, lift);
    const maxVertices = height * blocks.length * 6;
    const positions = new THREE.Float32BufferAttribute(new Float32Array(maxVertices * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const colors = new THREE.Float32BufferAttribute(new Float32Array(maxVertices * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', positions);
    geometry.setAttribute('color', colors);
    geometry.setDrawRange(0, 0);
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide}));
    // The bounds change with every column
    mesh.frustumCulled = false;

    let shown = -1;
    const show = (column: number) => {
        column = ((Math.floor(column) % width) + width) % width;
        if (column === shown) {
            return;
        }
        shown = column;
        let count = 0;
        for (const block of blocks) {
            for (let row = 0; row < height; row++) {
                const index = (row * width + column) * 4;
                if (pixels[index + 3] < SOLID_ALPHA) {
                    continue;
                }
                const top = height - row + block.lift;
                const bottom = top - 1;
                const corners = [[bottom, block.outer], [top, block.outer], [top, block.inner], [bottom, block.inner]];
                for (const corner of [0, 1, 2, 0, 2, 3]) {
                    positions.setXYZ(count, 0, corners[corner][0], corners[corner][1]);
                    colors.setXYZ(count,
                        SRGB_TO_LINEAR[pixels[index]] * SHADE_SIDE,
                        SRGB_TO_LINEAR[pixels[index + 1]] * SHADE_SIDE,
                        SRGB_TO_LINEAR[pixels[index + 2]] * SHADE_SIDE);
                    count++;
                }
            }
        }
        geometry.setDrawRange(0, count);
        positions.needsUpdate = true;
        colors.needsUpdate = true;
    };
    return {mesh, show};
};

export const disposeGroup = (group: THREE.Object3D) => {
    group.traverse((object) => {
        if (object instanceof THREE.Mesh) {
            object.geometry.dispose();
            const material = object.material as THREE.Material & { map?: THREE.Texture | null };
            material.map?.dispose();
            material.dispose();
        }
    });
};
