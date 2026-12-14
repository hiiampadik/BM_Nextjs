import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import type {DomSketch} from '../../types';
import {downloadPng} from '../../lib/png';
import {timestampedName} from '../../lib/filename';

/*
 * Three concentric rings of images around a vertical axis. Every image is bent into a wall of a cylinder (its left edge
 * meets the right edge of the ring) and extruded towards the axis pixel by pixel – the walls of the extrusion
 * carry the colors of the edge pixels, so they look like streaks of the outline. Nearest filtering keeps the pixels.
 *
 * Every image keeps its size, one image pixel is one unit of the scene, and stands on the ground (the bottoms are aligned).
 * Only when the ring would be wider than a texture can be, everything shrinks by the same factor.
 *
 * Layer 1 – overhead lines, innermost, its images repeat around the ring at the chosen spacing, rotates counter-clockwise
 *           (seen from above)
 * Layer 2 – trains, middle, images joined one after another into one ring (so the trains differ in height),
 *           rotates clockwise. The 2nd and 3rd quarter of its extrusion are lifted, see `depthBlocks`.
 * Layer 3 – throw-ups, outermost, every image placed once at a random spot of the ring, its bottom THROWUP_LIFT above
 *           the bottom of the trains, rotates counter-clockwise
 * Under layer 2 lies a pixel track (rails and sleepers, the `track` checkbox) that stands still.
 * The trains and throw-ups turn at the speed of their controls (`speed2`, `speed3`), the overhead lines at SPEED_1.
 *
 * The rings don't overlap: every layer is a band of its own depth (`depth1` – `depth3`, in % of the radius of layer 2),
 * layer 3 lies outside layer 2 and layer 1 inside it.
 */

const TAU = Math.PI * 2;

// Smallest circumference of the ring in pixels: trains that are shorter are followed by a gap up to it, also with no trains at all
const MIN_RING_WIDTH = 800;
// The 2nd and 3rd quarter of the extrusion of the trains are lifted by this many pixels
const TOOTH = 2;
// Track under the trains: rails on top, sleepers with gaps between them under them (pixels)
const RAIL_HEIGHT = 2;
const SLEEPER_HEIGHT = 4;
const SLEEPER_WIDTH = 5;
const SLEEPER_PERIOD = 14;
// Width of a rail and its distance from the edge of the track (pixels), the track is at least this wide even without depth
const RAIL_WIDTH = 2;
const RAIL_INSET = 4;
const MIN_TRACK_WIDTH = 12;
// Height of the track; the overhead lines stand on its bottom
const TRACK_HEIGHT = RAIL_HEIGHT + SLEEPER_HEIGHT;
const RAIL_COLOR = '#b4b4b4';
const SLEEPER_COLOR = '#6b4a2f';
// Speed of the overhead lines in degrees per second, counter-clockwise
const SPEED_1 = 0;
// The bottom of the throw-ups is this many pixels above the bottom of the trains
const THROWUP_LIFT = 9;
// Pixels with at least this alpha are solid, the rest is see-through (the same limit as alphaTest 0.5)
const SOLID_ALPHA = 128;
// Brightness of the walls of the extrusion against the face of the image, so the depth reads without lights
const SHADE_TOP = 0.9;
const SHADE_SIDE = 0.65;
const SHADE_BOTTOM = 0.45;
// Faces between the blocks of the extrusion that sit at different heights: the ones towards the viewer and the ones away from him
const SHADE_STEP_FRONT = 0.8;
const SHADE_STEP_BACK = 0.55;
// Starting view: from the front, this much above the ring
const CAMERA_ELEVATION = THREE.MathUtils.degToRad(22);
const CAMERA_FOV = 35;

// About this tool, written into the downloaded files. ASCII only, PNG text chunks are Latin-1.
const TOOL_TITLE = 'Sketch_03';
const TOOL_DESCRIPTION = 'Sketch_03, a three.js sketch in the playground of Bronislav Musil';
const TOOL_URL = 'https://www.bronislavmusil.com/playground/sketch_03';

type LayerKey = '1' | '2' | '3';

interface Picture {
    readonly image: HTMLImageElement;
    /** Object URL the image was loaded from, revoked when the picture is removed */
    readonly url: string;
    /** Width / height */
    readonly aspect: number;
}

interface PlacedPicture extends Picture {
    /** Where around the ring its center sits, 0 to 1 */
    readonly position: number;
}

// sRGB byte → linear value, vertex colors are linear while the image texture is decoded as sRGB
const SRGB_TO_LINEAR = Array.from({length: 256}, (_, byte) => {
    const value = byte / 255;
    return value < 0.04045 ? value * 0.0773993808 : Math.pow(value * 0.9478672986 + 0.0521327014, 2.4);
});

const loadPicture = async (file: File): Promise<Picture | null> => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    try {
        await image.decode();
    } catch {
        URL.revokeObjectURL(url);
        return null;
    }
    if (!image.naturalWidth || !image.naturalHeight) {
        URL.revokeObjectURL(url);
        return null;
    }
    return {image, url, aspect: image.naturalWidth / image.naturalHeight};
};

const createStrip = (width: number, height: number): CanvasRenderingContext2D => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', {willReadFrequently: true})!;
    // Scaled without smoothing, every source pixel stays a sharp block
    context.imageSmoothingEnabled = false;
    return context;
};

/** Draws the image at `x` and `y` of the strip, the part over its right end continues from the left one */
const drawWrapped = (context: CanvasRenderingContext2D, image: CanvasImageSource, x: number, y: number, width: number, height: number) => {
    const stripWidth = context.canvas.width;
    const left = ((Math.round(x) % stripWidth) + stripWidth) % stripWidth;
    // The copy at `left` and the ones shifted by whole strips to the left, as long as they reach into the strip
    for (let copy = left; copy + width > 0; copy -= stripWidth) {
        context.drawImage(image, copy, y, width, height);
    }
};

/** Open cylinder of `columns` segments, its texture wraps once around it, seen from outside */
const cylinderGeometry = (radius: number, columns: number, height: number): THREE.BufferGeometry => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const step = TAU / columns;
    for (let column = 0; column <= columns; column++) {
        const angle = column * step;
        const x = radius * Math.sin(angle);
        const z = radius * Math.cos(angle);
        positions.push(x, 0, z, x, height, z);
        uvs.push(column / columns, 0, column / columns, 1);
    }
    for (let column = 0; column < columns; column++) {
        const bottom = column * 2;
        // Counter-clockwise from outside: bottom left, bottom right, top right / bottom left, top right, top left
        indices.push(bottom, bottom + 2, bottom + 3, bottom, bottom + 3, bottom + 1);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    return geometry;
};

/** Part of the depth of the extrusion between two radii, shifted up by `lift` pixels (a whole number) */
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
const wallGeometry = (pixels: Uint8ClampedArray, columns: number, rows: number, blocks: readonly DepthBlock[]): THREE.BufferGeometry => {
    const positions: number[] = [];
    const colors: number[] = [];
    const step = TAU / columns;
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
    const point = (radius: number, angle: number, y: number) => {
        positions.push(radius * Math.sin(angle), y, radius * Math.cos(angle));
    };
    const quad = (corners: readonly (readonly [number, number, number])[], shade: number) => {
        for (const index of [0, 1, 2, 0, 2, 3]) {
            point(...corners[index]);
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
                const left = column * step;
                const right = left + step;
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

    // Between two blocks at different heights, at the radius where they meet: a pixel of one block that has no pixel
    // of the other one at the same height shows its face there, the block towards the viewer (`near`) facing away from him
    for (let index = 1; index < blocks.length; index++) {
        const near = blocks[index - 1];
        const far = blocks[index];
        if (near.lift === far.lift) {
            continue;
        }
        const radius = near.inner;
        const face = (column: number, row: number, lift: number, shade: number) => {
            setColor(column, row);
            const bottom = rows - row - 1 + lift;
            const left = column * step;
            const right = left + step;
            quad([[radius, left, bottom], [radius, right, bottom], [radius, right, bottom + 1], [radius, left, bottom + 1]], shade);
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

/** The strip bent into a ring of `radius` and extruded towards the axis up to `inner` (0 = the axis), see `depthBlocks` for `lift` */
const buildRing = (strip: CanvasRenderingContext2D, radius: number, inner: number, lift = 0): THREE.Group => {
    const {width, height} = strip.canvas;
    const group = new THREE.Group();

    const texture = new THREE.CanvasTexture(strip.canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;

    group.add(new THREE.Mesh(cylinderGeometry(radius, width, height), new THREE.MeshBasicMaterial({map: texture, alphaTest: 0.5})));
    if (inner > 0) {
        // The back of the extrusion, facing the axis
        group.add(new THREE.Mesh(
            cylinderGeometry(inner, width, height),
            new THREE.MeshBasicMaterial({map: texture, alphaTest: 0.5, side: THREE.BackSide}),
        ));
    }
    if (inner < radius) {
        const pixels = strip.getImageData(0, 0, width, height).data;
        group.add(new THREE.Mesh(
            wallGeometry(pixels, width, height, depthBlocks(radius, inner, lift)),
            new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide}),
        ));
    }
    return group;
};

/**
 * Track under the trains, from above two rails along the ring with sleepers across them, from the side
 * the ends of the sleepers with the rails over them. Its top is at y = 0, `circumference` in pixels gives the number of sleepers.
 */
const buildTrack = (circumference: number, outer: number, inner: number): THREE.Mesh => {
    const positions: number[] = [];
    const colors: number[] = [];
    const count = Math.max(1, Math.round(circumference / SLEEPER_PERIOD));
    const step = TAU / count;
    const sleeperAngle = step * SLEEPER_WIDTH / SLEEPER_PERIOD;

    /** Box between two radii, two angles and two heights; no bottom, nobody sees it */
    const box = (r0: number, r1: number, a0: number, a1: number, y0: number, y1: number, color: THREE.Color) => {
        const point = (radius: number, angle: number, y: number) => [radius * Math.sin(angle), y, radius * Math.cos(angle)];
        const face = (corners: number[][], shade: number) => {
            for (const index of [0, 1, 2, 0, 2, 3]) {
                positions.push(...corners[index]);
                colors.push(color.r * shade, color.g * shade, color.b * shade);
            }
        };
        face([point(r0, a0, y1), point(r1, a0, y1), point(r1, a1, y1), point(r0, a1, y1)], 1);
        face([point(r1, a0, y0), point(r1, a1, y0), point(r1, a1, y1), point(r1, a0, y1)], SHADE_SIDE);
        face([point(r0, a0, y0), point(r0, a1, y0), point(r0, a1, y1), point(r0, a0, y1)], SHADE_SIDE);
        face([point(r0, a0, y0), point(r1, a0, y0), point(r1, a0, y1), point(r0, a0, y1)], SHADE_SIDE);
        face([point(r0, a1, y0), point(r1, a1, y0), point(r1, a1, y1), point(r0, a1, y1)], SHADE_SIDE);
    };

    const rail = new THREE.Color(RAIL_COLOR);
    const sleeper = new THREE.Color(SLEEPER_COLOR);
    const railTop = 0;
    const railBottom = -RAIL_HEIGHT;
    const sleeperBottom = -RAIL_HEIGHT - SLEEPER_HEIGHT;
    for (let index = 0; index < count; index++) {
        const angle = index * step;
        box(inner, outer, angle, angle + sleeperAngle, sleeperBottom, railBottom, sleeper);
        // The rails in pieces of one period, joined end to end
        box(inner + RAIL_INSET, inner + RAIL_INSET + RAIL_WIDTH, angle, angle + step, railBottom, railTop, rail);
        box(outer - RAIL_INSET - RAIL_WIDTH, outer - RAIL_INSET, angle, angle + step, railBottom, railTop, rail);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide}));
};

const disposeGroup = (group: THREE.Object3D) => {
    group.traverse((object) => {
        if (object instanceof THREE.Mesh) {
            object.geometry.dispose();
            const material = object.material as THREE.Material & { map?: THREE.Texture | null };
            material.map?.dispose();
            material.dispose();
        }
    });
};

const sketch: DomSketch = ({container, params, actions, uploads, viewInset}) => {
    const renderer = new THREE.WebGLRenderer({antialias: true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 1, 10000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // Each layer turns on its own
    const layerGroups: Record<LayerKey, THREE.Group> = {'1': new THREE.Group(), '2': new THREE.Group(), '3': new THREE.Group()};
    const trackGroup = new THREE.Group();
    const allGroups = [...Object.values(layerGroups), trackGroup];
    allGroups.forEach((group) => scene.add(group));

    const pictures: { '1': Picture[], '2': Picture[], '3': PlacedPicture[] } = {'1': [], '2': [], '3': []};

    // Size of the whole scene the camera was fitted to last time
    let fittedSize = 0;
    let dirty = true;
    let builtWith = '';

    const rebuild = () => {
        allGroups.forEach((group) => {
            group.children.forEach(disposeGroup);
            group.clear();
        });

        // The circumference in pixels is the joined width of the trains; a texture can't be wider than the GPU allows,
        // then everything shrinks by the same factor
        const maxWidth = renderer.capabilities.maxTextureSize;
        const naturalCircumference = Math.max(
            MIN_RING_WIDTH,
            pictures['2'].reduce((sum, picture) => sum + picture.image.naturalWidth, 0),
        );
        const scale = Math.min(1, maxWidth / naturalCircumference);
        const px = (value: number) => Math.max(1, Math.round(value * scale));
        const widths = pictures['2'].map((picture) => px(picture.image.naturalWidth));
        const circumference = Math.min(maxWidth, Math.max(px(MIN_RING_WIDTH), widths.reduce((sum, width) => sum + width, 0)));
        const radius = circumference / TAU;
        // Bands of the rings, layer 1 inside layer 2 and layer 3 outside it, each as deep as its control says.
        // Layer 1 ends at the axis at the latest.
        const depth = (layer: LayerKey) => radius * Number(params[`depth${layer}`]) / 100;
        const innerRadius = Math.max(0, radius - depth('2'));
        const outerRadius = radius + depth('3');
        // The images are as tall as the tallest of the layer, all stand on the bottom of the strip
        const stripHeight = (list: readonly Picture[]) => Math.max(...list.map((picture) => px(picture.image.naturalHeight)));
        // Height of the whole scene
        let sceneHeight = 1;

        if (pictures['2'].length > 0) {
            const height = stripHeight(pictures['2']);
            const strip = createStrip(circumference, height);
            let x = 0;
            pictures['2'].forEach((picture, index) => {
                const pictureHeight = px(picture.image.naturalHeight);
                strip.drawImage(picture.image, x, height - pictureHeight, widths[index], pictureHeight);
                x += widths[index];
            });
            layerGroups['2'].add(buildRing(strip, radius, innerRadius, Math.round(TOOTH * scale)));
            sceneHeight = Math.max(sceneHeight, height);
        }

        // The track under the trains, as deep as they are; it's there even without them
        trackGroup.add(buildTrack(circumference, radius, Math.min(innerRadius, radius - MIN_TRACK_WIDTH)));

        if (pictures['3'].length > 0) {
            const height = stripHeight(pictures['3']);
            const strip = createStrip(circumference, height);
            pictures['3'].forEach((picture) => {
                const width = px(picture.image.naturalWidth);
                const pictureHeight = px(picture.image.naturalHeight);
                drawWrapped(strip, picture.image, picture.position * circumference - width / 2, height - pictureHeight, width, pictureHeight);
            });
            const ring = buildRing(strip, outerRadius, radius);
            ring.position.y = px(THROWUP_LIFT);
            layerGroups['3'].add(ring);
            sceneHeight = Math.max(sceneHeight, height + ring.position.y);
        }

        if (pictures['1'].length > 0) {
            const height = stripHeight(pictures['1']);
            const strip = createStrip(circumference, height);
            // As many copies as fit the ring at the chosen spacing (in heights of the layer), the images take turns
            const count = Math.max(1, Math.round(circumference / (Number(params.spacing) * height)));
            for (let index = 0; index < count; index++) {
                const picture = pictures['1'][index % pictures['1'].length];
                const width = px(picture.image.naturalWidth);
                const pictureHeight = px(picture.image.naturalHeight);
                drawWrapped(strip, picture.image, (index / count) * circumference - width / 2, height - pictureHeight, width, pictureHeight);
            }
            const ring = buildRing(strip, innerRadius, Math.max(0, innerRadius - depth('1')));
            ring.position.y = -TRACK_HEIGHT;
            layerGroups['1'].add(ring);
            sceneHeight = Math.max(sceneHeight, height - TRACK_HEIGHT);
        }

        fit(pictures['3'].length > 0 ? outerRadius : radius, sceneHeight);
    };

    /**
     * Keeps the whole ring in view. The first time from the starting angle, later the camera keeps its direction
     * and moves by as much as the scene grew, so a zoom of the user stays.
     */
    const fit = (radius: number, height: number) => {
        const size = Math.hypot(radius, height / 2);
        const target = new THREE.Vector3(0, height / 2, 0);
        if (fittedSize === 0) {
            const halfFov = THREE.MathUtils.degToRad(CAMERA_FOV / 2);
            // The scene is centered in the part of the view the panel doesn't cover, so it has to fit that
            const freeAspect = Math.max(0.1, (container.clientWidth - viewInset.left) / Math.max(1, container.clientHeight));
            const halfFovHorizontal = Math.atan(Math.tan(halfFov) * freeAspect);
            const distance = size / Math.sin(Math.min(halfFov, halfFovHorizontal)) * 1.1;
            camera.position.set(0, Math.sin(CAMERA_ELEVATION), Math.cos(CAMERA_ELEVATION)).multiplyScalar(distance).add(target);
        } else {
            const offset = camera.position.clone().sub(controls.target).multiplyScalar(size / fittedSize);
            camera.position.copy(target).add(offset);
        }
        controls.target.copy(target);
        const distance = camera.position.distanceTo(target);
        camera.near = distance / 100;
        camera.far = distance * 100;
        camera.updateProjectionMatrix();
        controls.update();
        fittedSize = size;
    };

    // The picture is shifted so that its center lies in the middle of the part of the view right of the panel
    let appliedInset = -1;
    const applyViewOffset = () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        const left = Math.min(Math.max(0, viewInset.left), width * 0.8);
        if (left !== appliedInset) {
            appliedInset = left;
            camera.setViewOffset(width, height, -left / 2, 0, width, height);
        }
    };

    const resize = () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        renderer.setSize(width, height);
        camera.aspect = width / Math.max(1, height);
        camera.updateProjectionMatrix();
        // The full size of the view changed
        appliedInset = -1;
        applyViewOffset();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const removePictures = (list: Picture[]) => list.forEach((picture) => URL.revokeObjectURL(picture.url));

    uploads.images = async (files) => {
        // Read once, the layer may change while the files load
        const layer = params.layer as LayerKey;
        const loaded = await Promise.all(files.filter((file) => file.type.startsWith('image/')).map(loadPicture));
        for (const picture of loaded) {
            if (!picture) {
                continue;
            }
            if (layer === '3') {
                // A random spot, once – it stays there
                pictures['3'].push({...picture, position: Math.random()});
            } else {
                pictures[layer].push(picture);
            }
        }
        dirty = true;
    };

    actions.removeLast = () => {
        const removed = pictures[params.layer as LayerKey].pop();
        if (removed) {
            removePictures([removed]);
            dirty = true;
        }
    };

    actions.clear = () => {
        const layer = params.layer as LayerKey;
        removePictures(pictures[layer]);
        pictures[layer] = [];
        dirty = true;
    };

    // Downloads are named by the time they were made, e.g. sketch_03_2026-12-13_14-05-09.png
    actions.downloadPng = async () => {
        // The drawing buffer is cleared after it's shown, so it's drawn again right before it's read.
        // The file isn't covered by the panel, so the scene is centered in the whole picture.
        camera.clearViewOffset();
        renderer.render(scene, camera);
        // The next frame brings the offset back; the canvas is read synchronously by the call below
        appliedInset = -1;
        const date = new Date();
        await downloadPng(renderer.domElement, `${timestampedName('sketch_03', date)}.png`, {
            'Title': TOOL_TITLE,
            'Description': `Created with ${TOOL_DESCRIPTION}`,
            'Software': TOOL_DESCRIPTION,
            'Source': TOOL_URL,
            'Creation Time': date.toUTCString(),
        });
    };

    const clock = new THREE.Clock();
    let frame = requestAnimationFrame(function animate() {
        frame = requestAnimationFrame(animate);
        const delta = clock.getDelta();

        // Controls that change the geometry rebuild it, the others are read every frame
        const buildKey = `${params.depth1}|${params.depth2}|${params.depth3}|${params.spacing}`;
        if (dirty || buildKey !== builtWith) {
            dirty = false;
            builtWith = buildKey;
            rebuild();
        }

        // Seen from above, a positive turn around Y is counter-clockwise
        layerGroups['1'].rotation.y += THREE.MathUtils.degToRad(SPEED_1) * delta;
        layerGroups['2'].rotation.y -= THREE.MathUtils.degToRad(Number(params.speed2)) * delta;
        layerGroups['3'].rotation.y += THREE.MathUtils.degToRad(Number(params.speed3)) * delta;

        trackGroup.visible = params.track === 'true';
        applyViewOffset();
        renderer.setClearColor(params.background);
        controls.update();
        renderer.render(scene, camera);
    });

    return () => {
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        controls.dispose();
        allGroups.forEach(disposeGroup);
        removePictures([...pictures['1'], ...pictures['2'], ...pictures['3']]);
        renderer.dispose();
        renderer.domElement.remove();
        delete uploads.images;
        delete actions.removeLast;
        delete actions.clear;
        delete actions.downloadPng;
    };
};

export default sketch;
