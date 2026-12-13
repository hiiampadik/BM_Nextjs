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
 * Layer 1 – innermost, its images repeat around the ring, as many times as fit the size of layer 2, 3× its height,
 *           rotates counter-clockwise (seen from above)
 * Layer 2 – middle, images joined one after another into one ring, rotates clockwise
 * Layer 3 – outermost, every image placed once at a random spot of the ring, 70 % of the height of layer 2,
 *           5 % of that height above the center of layer 2, rotates counter-clockwise
 * Every layer turns at its own speed (`speed1` – `speed3`).
 *
 * The rings don't overlap: every layer is a band of its own depth (`depth1` – `depth3`, in % of the radius of layer 2),
 * layer 3 lies outside layer 2 and layer 1 inside it.
 */

const TAU = Math.PI * 2;

// Ring of layer 2 before any image is in it, in heights of the layer (its circumference is 2π × 1.5 heights)
const EMPTY_RING = TAU * 1.5;
// Layer 1 is this many times taller than layer 2
const LAYER_1_HEIGHT = 3;
// Layer 3 is this part of the height of layer 2
const LAYER_3_HEIGHT = 0.7;
// Layer 3 is centered on layer 2 and then lifted by this part of the height of layer 2
const LAYER_3_LIFT = 0.05;
// Height of layer 2 in pixels with `resolution: auto` and no image to take it from
const DEFAULT_RESOLUTION = 48;
const MIN_RESOLUTION = 8;
const MAX_RESOLUTION = 256;
// Pixels with at least this alpha are solid, the rest is see-through (the same limit as alphaTest 0.5)
const SOLID_ALPHA = 128;
// Brightness of the walls of the extrusion against the face of the image, so the depth reads without lights
const SHADE_TOP = 0.9;
const SHADE_SIDE = 0.65;
const SHADE_BOTTOM = 0.45;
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

/** Draws the image at `x` of the strip, the part over its right end continues from the left one */
const drawWrapped = (context: CanvasRenderingContext2D, image: CanvasImageSource, x: number, width: number, height: number) => {
    const stripWidth = context.canvas.width;
    const left = ((Math.round(x) % stripWidth) + stripWidth) % stripWidth;
    // The copy at `left` and the ones shifted by whole strips to the left, as long as they reach into the strip
    for (let copy = left; copy + width > 0; copy -= stripWidth) {
        context.drawImage(image, copy, 0, width, height);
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

/**
 * Walls of the extrusion: for every solid pixel a quad on each side where its neighbour is see-through,
 * from the outer radius to the inner one, in the color of the pixel. The strip wraps around, its first and
 * last column are neighbours.
 */
const wallGeometry = (pixels: Uint8ClampedArray, columns: number, rows: number, outer: number, inner: number): THREE.BufferGeometry => {
    const positions: number[] = [];
    const colors: number[] = [];
    const step = TAU / columns;
    const solid = (column: number, row: number) =>
        row >= 0 && row < rows && pixels[(row * columns + ((column + columns) % columns)) * 4 + 3] >= SOLID_ALPHA;

    let red = 0;
    let green = 0;
    let blue = 0;
    const point = (radius: number, angle: number, y: number) => {
        positions.push(radius * Math.sin(angle), y, radius * Math.cos(angle));
    };
    const quad = (corners: readonly (readonly [number, number, number])[], shade: number) => {
        for (const index of [0, 1, 2, 0, 2, 3]) {
            point(...corners[index]);
            colors.push(red * shade, green * shade, blue * shade);
        }
    };

    for (let row = 0; row < rows; row++) {
        // Row 0 is the top of the image
        const top = rows - row;
        const bottom = top - 1;
        for (let column = 0; column < columns; column++) {
            const index = (row * columns + column) * 4;
            if (pixels[index + 3] < SOLID_ALPHA) {
                continue;
            }
            red = SRGB_TO_LINEAR[pixels[index]];
            green = SRGB_TO_LINEAR[pixels[index + 1]];
            blue = SRGB_TO_LINEAR[pixels[index + 2]];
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

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return geometry;
};

/** The strip bent into a ring of `radius` and extruded towards the axis up to `inner` (0 = the axis) */
const buildRing = (strip: CanvasRenderingContext2D, radius: number, inner: number): THREE.Group => {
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
            wallGeometry(pixels, width, height, radius, inner),
            new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide}),
        ));
    }
    return group;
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

const sketch: DomSketch = ({container, params, actions, uploads}) => {
    const renderer = new THREE.WebGLRenderer({antialias: true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 1, 10000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // Each layer turns on its own
    const layerGroups: Record<LayerKey, THREE.Group> = {'1': new THREE.Group(), '2': new THREE.Group(), '3': new THREE.Group()};
    Object.values(layerGroups).forEach((group) => scene.add(group));

    const pictures: { '1': Picture[], '2': Picture[], '3': PlacedPicture[] } = {'1': [], '2': [], '3': []};

    // Size of the whole scene the camera was fitted to last time
    let fittedSize = 0;
    let dirty = true;
    let builtWith = '';

    /** Height of layer 2 in pixels – the chosen one (like `48px`), or the height of the first image */
    const resolution = (): number => {
        if (params.resolution !== 'auto') {
            return parseInt(params.resolution, 10);
        }
        const first = pictures['2'][0] ?? pictures['3'][0];
        const height = first
            ? first.image.naturalHeight
            : pictures['1'][0] ? pictures['1'][0].image.naturalHeight / LAYER_1_HEIGHT : DEFAULT_RESOLUTION;
        return Math.round(Math.min(MAX_RESOLUTION, Math.max(MIN_RESOLUTION, height)));
    };

    const rebuild = () => {
        Object.values(layerGroups).forEach((group) => {
            group.children.forEach(disposeGroup);
            group.clear();
        });

        // The circumference in pixels is the joined width of layer 2; a texture can't be wider than the GPU allows
        const maxWidth = renderer.capabilities.maxTextureSize;
        const ringAspect = pictures['2'].length > 0 ? pictures['2'].reduce((sum, picture) => sum + picture.aspect, 0) : EMPTY_RING;
        const unit = Math.max(1, Math.min(resolution(), Math.floor(maxWidth / ringAspect), Math.floor(maxWidth / LAYER_1_HEIGHT)));
        const widths = pictures['2'].map((picture) => Math.max(1, Math.round(picture.aspect * unit)));
        const circumference = Math.min(maxWidth, widths.length > 0 ? widths.reduce((sum, width) => sum + width, 0) : Math.round(EMPTY_RING * unit));
        const radius = circumference / TAU;
        // Bands of the rings, layer 1 inside layer 2 and layer 3 outside it, each as deep as its control says.
        // Layer 1 ends at the axis at the latest.
        const depth = (layer: LayerKey) => radius * Number(params[`depth${layer}`]) / 100;
        const innerRadius = Math.max(0, radius - depth('2'));
        const outerRadius = radius + depth('3');

        if (pictures['2'].length > 0) {
            const strip = createStrip(circumference, unit);
            let x = 0;
            pictures['2'].forEach((picture, index) => {
                strip.drawImage(picture.image, x, 0, widths[index], unit);
                x += widths[index];
            });
            layerGroups['2'].add(buildRing(strip, radius, innerRadius));
        }

        if (pictures['3'].length > 0) {
            const height = Math.max(1, Math.round(unit * LAYER_3_HEIGHT));
            const strip = createStrip(circumference, height);
            pictures['3'].forEach((picture) => {
                const width = Math.max(1, Math.round(picture.aspect * height));
                drawWrapped(strip, picture.image, picture.position * circumference - width / 2, width, height);
            });
            const ring = buildRing(strip, outerRadius, radius);
            ring.position.y = (unit - height) / 2 + unit * LAYER_3_LIFT;
            layerGroups['3'].add(ring);
        }

        if (pictures['1'].length > 0) {
            const height = unit * LAYER_1_HEIGHT;
            const strip = createStrip(circumference, height);
            // As many copies as fit the ring at the chosen spacing, the images take turns
            const count = Math.max(1, Math.round(circumference / (Number(params.spacing) * unit)));
            for (let index = 0; index < count; index++) {
                const picture = pictures['1'][index % pictures['1'].length];
                const width = Math.max(1, Math.round(picture.aspect * height));
                drawWrapped(strip, picture.image, (index / count) * circumference - width / 2, width, height);
            }
            layerGroups['1'].add(buildRing(strip, innerRadius, Math.max(0, innerRadius - depth('1'))));
        }

        fit(pictures['3'].length > 0 ? outerRadius : radius, pictures['1'].length > 0 ? unit * LAYER_1_HEIGHT : unit);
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
            const halfFovHorizontal = Math.atan(Math.tan(halfFov) * camera.aspect);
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

    const resize = () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        renderer.setSize(width, height);
        camera.aspect = width / Math.max(1, height);
        camera.updateProjectionMatrix();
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
        // The drawing buffer is cleared after it's shown, so it's drawn again right before it's read
        renderer.render(scene, camera);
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
        const buildKey = `${params.resolution}|${params.depth1}|${params.depth2}|${params.depth3}|${params.spacing}`;
        if (dirty || buildKey !== builtWith) {
            dirty = false;
            builtWith = buildKey;
            rebuild();
        }

        // Seen from above, a positive turn around Y is counter-clockwise
        layerGroups['1'].rotation.y += THREE.MathUtils.degToRad(Number(params.speed1)) * delta;
        layerGroups['2'].rotation.y -= THREE.MathUtils.degToRad(Number(params.speed2)) * delta;
        layerGroups['3'].rotation.y += THREE.MathUtils.degToRad(Number(params.speed3)) * delta;

        renderer.setClearColor(params.background);
        controls.update();
        renderer.render(scene, camera);
    });

    return () => {
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        controls.dispose();
        Object.values(layerGroups).forEach(disposeGroup);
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
