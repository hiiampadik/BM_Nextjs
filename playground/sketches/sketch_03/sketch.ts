import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import type {DomSketch} from '../../types';
import {downloadPng} from '../../lib/png';
import {timestampedName} from '../../lib/filename';
import {galleryTargetDragType} from '../../lib/gallery';
import {buildBand, buildCap, type Cap, createStrip, disposeGroup, drawWrapped, ringBend, SOLID_ALPHA, straightBend, TAU} from './extrude';

/*
 * Images extruded pixel by pixel (see ./extrude.ts) in one of two scenes, chosen by the `scene` control.
 * Every image keeps its size, one image pixel is one unit of the scene, and stands on the ground (the bottoms are aligned).
 * Only when a strip would be wider than a texture can be, everything shrinks by the same factor.
 *
 * Ring – three concentric rings around a vertical axis:
 * Layer 1 – overhead lines, innermost, its images repeat around the ring every SPACING_1 heights, rotates counter-clockwise
 *           (seen from above)
 * Layer 2 – trains, middle, images joined one after another into one ring (so the trains differ in height),
 *           rotates clockwise. The 2nd and 3rd quarter of its extrusion are lifted, see `depthBlocks`.
 * Layer 3 – throw-ups, outermost, every image placed once at a random spot of the ring, its bottom THROWUP_LIFT above
 *           the bottom of the trains, rotates counter-clockwise
 * The trains and throw-ups turn at the speed of their controls (`speed2`, `speed3`), the overhead lines at SPEED_1.
 * The rings don't overlap: every layer is a band of its own fixed depth (DEPTH), layer 3 lies outside layer 2
 * and layer 1 inside it.
 *
 * Tracks – TRACK_DIRECTIONS.length parallel straight tracks, from the back to the front, every train with the throw-ups
 * pressed on its front. The overhead lines stand only in the gaps of MAST_GAPS, turned across the tracks with the pole
 * in the gap and the arm over the track behind or in front of it (half of the masts of a gap each way); every mast has
 * a random image, side and spot along the tracks.
 * All tracks end at the same two points, a train that runs over one end comes back from the other one and the cut
 * is filled with the colors of the pixels there. The trains run at about `speedTracks` (every track a bit differently,
 * TRACK_SPEED_JITTER) in the direction of their track, the lines and throw-ups stand. A train dragged out of the gallery
 * goes to the track under the cursor (highlighted by a grey area while it's dragged), otherwise to the shortest one.
 */

// Smallest circumference of the ring in pixels: trains that are shorter are followed by a gap up to it, also with no trains at all
const MIN_RING_WIDTH = 600;
// How deep every layer is extruded, in pixels, the same however many trains there are.
// 2 %, 60 % and 2 % of the radius of a ring with a circumference of 400 px.
const DEPTH_REFERENCE_RADIUS = 400 / TAU;
const DEPTH: Record<LayerKey, number> = {
    '1': DEPTH_REFERENCE_RADIUS * 0.02,
    '2': DEPTH_REFERENCE_RADIUS * 0.6,
    '3': DEPTH_REFERENCE_RADIUS * 0.02,
};
// Distance between the copies of the overhead lines around the ring and along the tracks, in heights of the layer
const SPACING_1 = 0.75;
// The 2nd and 3rd quarter of the extrusion of the trains are lifted by this many pixels
const TOOTH = 2;
// Speed of the overhead lines in degrees per second, counter-clockwise
const SPEED_1 = 0;
// The bottom of the throw-ups is this many pixels above the bottom of the trains
const THROWUP_LIFT = 9;
// How many times every added throw-up is shown, each copy at its own random spot
const THROWUP_COPIES = 2;
// Height the camera is aimed and fitted to, about the tallest layer (the overhead lines), whatever is in the scene
const FIT_HEIGHT = 120;
// Starting view: from the front, this much above the scene
const CAMERA_ELEVATION: Record<SceneKey, number> = {
    ring: THREE.MathUtils.degToRad(22),
    tracks: THREE.MathUtils.degToRad(30),
};
const CAMERA_FOV = 35;

// Direction and speed of every track from the back to the front, as a multiple of `speedTracks`: negative to the left,
// positive to the right. The third one crawls at a tenth of the speed in the direction of the first one.
const TRACK_DIRECTIONS = [-1, 1, -0.1, -1] as const;
// Shortest length of the tracks in pixels; otherwise the longest track decides
const MIN_TRACK_LENGTH = 600;
// Every track runs this much faster or slower than `speedTracks` at most (0.15 = ±15 %), chosen once when the sketch starts
const TRACK_SPEED_JITTER = 0.15;
// Gaps between the tracks with the overhead lines, as the index of the track behind the gap (0 = between the 1st and 2nd track)
const MAST_GAPS = [0, 2];
// Gap between two tracks in pixels, from the front of the throw-ups of one to the back of the train of the next one.
// With the overhead lines it's two MAST_CLEARANCE, one in front of and one behind the poles.
const ROW_GAP = 10;
const MAST_CLEARANCE = 4;
// The masts along the tracks are evenly spaced every SPACING_1 heights, each then shifted by up to this part of the spacing to either side
const MAST_JITTER = 0.45;
// Thickness of the overhead lines on the tracks in pixels; seen from the front they show only it, the thin layer 1 would be almost invisible
const MAST_THICKNESS = 3;
// The grey area under a track reaches this many pixels in front of and behind the train
const HIGHLIGHT_MARGIN = 4;
const HIGHLIGHT_COLOR = 0x808080;
const HIGHLIGHT_OPACITY = 0.5;
// The track stays highlighted this long after the last dragover, the browser sends one every few dozen ms even when the cursor stands
const HIGHLIGHT_HOLD_MS = 200;

// About this tool, written into the downloaded files. ASCII only, PNG text chunks are Latin-1.
const TOOL_TITLE = 'Sketch_03';
const TOOL_DESCRIPTION = 'Sketch_03, a three.js sketch in the playground of Bronislav Musil';
const TOOL_URL = 'https://www.bronislavmusil.com/playground/sketch_03';

type LayerKey = '1' | '2' | '3';
type SceneKey = 'ring' | 'tracks';

interface Picture {
    readonly image: HTMLImageElement;
    /** Object URL the image was loaded from, revoked when the picture is removed */
    readonly url: string;
    /** Width / height */
    readonly aspect: number;
}

interface Train extends Picture {
    /** Index into TRACK_DIRECTIONS, used by the tracks */
    readonly track: number;
}

interface ThrowupSpot {
    /** Where along the ring or the track its center sits, 0 to 1 */
    readonly position: number;
    /** Track it's pressed on, index into TRACK_DIRECTIONS */
    readonly slot: number;
}

interface Throwup extends Picture {
    /** Every added throw-up is shown THROWUP_COPIES times, each at a random spot */
    readonly spots: readonly ThrowupSpot[];
}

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

const sketch: DomSketch = ({container, params, actions, uploads, viewInset}) => {
    const renderer = new THREE.WebGLRenderer({antialias: true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    // The ends of the tracks cut the trains
    renderer.localClippingEnabled = true;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 1, 10000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    // Everything the current scene built, thrown away on every rebuild
    const content = new THREE.Group();
    scene.add(content);
    // Moves what the current scene built, called every frame
    let move: (delta: number) => void = () => {};

    const pictures: { '1': Picture[], '2': Train[], '3': Throwup[] } = {'1': [], '2': [], '3': []};

    // Size of the whole scene the camera was fitted to last time, 0 until the scene is shown for the first time
    let fittedSize = 0;
    let dirty = true;
    let builtScene: SceneKey | null = null;

    // Tracks: where they are, for finding the one under the cursor, and the grey area under one of them
    let trackBoxes: THREE.Box3[] = [];
    let highlight: THREE.Mesh | null = null;
    let highlightZ: number[] = [];
    // Shift of the trains of every track along it, kept across rebuilds so the trains don't jump
    const trackOffsets = TRACK_DIRECTIONS.map(() => 0);
    const trackSpeedFactors = TRACK_DIRECTIONS.map(() => 1 + (Math.random() * 2 - 1) * TRACK_SPEED_JITTER);
    // Random numbers that pick the image, side and spot of every mast along the tracks, kept by a key of the mast
    // so the masts don't change on every rebuild
    const lineChoices = new Map<string, number>();
    const lineChoice = (key: string) => {
        if (!lineChoices.has(key)) {
            lineChoices.set(key, Math.random());
        }
        return lineChoices.get(key)!;
    };

    const buildRing = () => {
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
        const bend = ringBend(circumference);
        // Bands of the rings, layer 1 inside layer 2 and layer 3 outside it. Layer 1 ends at the axis at the latest.
        const depth = (layer: LayerKey) => DEPTH[layer] * scale;
        const innerRadius = Math.max(0, radius - depth('2'));
        const outerRadius = radius + depth('3');
        const stripHeight = (list: readonly Picture[]) => Math.max(...list.map((picture) => px(picture.image.naturalHeight)));

        // Each layer turns on its own
        const layers: Record<LayerKey, THREE.Group> = {'1': new THREE.Group(), '2': new THREE.Group(), '3': new THREE.Group()};
        Object.values(layers).forEach((group) => content.add(group));

        if (pictures['2'].length > 0) {
            const height = stripHeight(pictures['2']);
            const strip = createStrip(circumference, height);
            let x = 0;
            pictures['2'].forEach((picture, index) => {
                const pictureHeight = px(picture.image.naturalHeight);
                strip.drawImage(picture.image, x, height - pictureHeight, widths[index], pictureHeight);
                x += widths[index];
            });
            layers['2'].add(buildBand(strip, bend, radius, innerRadius, {lift: Math.round(TOOTH * scale), back: innerRadius > 0}));
        }

        if (pictures['3'].length > 0) {
            const height = stripHeight(pictures['3']);
            const strip = createStrip(circumference, height);
            pictures['3'].forEach((picture) => {
                const width = px(picture.image.naturalWidth);
                const pictureHeight = px(picture.image.naturalHeight);
                picture.spots.forEach((spot) => {
                    drawWrapped(strip, picture.image, spot.position * circumference - width / 2, height - pictureHeight, width, pictureHeight);
                });
            });
            const band = buildBand(strip, bend, outerRadius, radius);
            band.position.y = px(THROWUP_LIFT);
            layers['3'].add(band);
        }

        if (pictures['1'].length > 0) {
            const strip = overheadLineStrip(circumference, px);
            const inner = Math.max(0, innerRadius - depth('1'));
            layers['1'].add(buildBand(strip, bend, innerRadius, inner, {back: inner > 0}));
        }

        move = (delta) => {
            // Seen from above, a positive turn around Y is counter-clockwise
            layers['1'].rotation.y += THREE.MathUtils.degToRad(SPEED_1) * delta;
            layers['2'].rotation.y -= THREE.MathUtils.degToRad(Number(params.speed2)) * delta;
            layers['3'].rotation.y += THREE.MathUtils.degToRad(Number(params.speed3)) * delta;
        };

        // Always with the band of the throw-ups, even an empty one, so adding the first throw-up doesn't zoom
        fit(Math.hypot(outerRadius, FIT_HEIGHT / 2), new THREE.Vector3(0, FIT_HEIGHT / 2, 0), CAMERA_ELEVATION.ring);
    };

    /** The overhead lines repeated along a strip of `width`, as many copies as fit at SPACING_1, the images take turns */
    const overheadLineStrip = (width: number, px: (value: number) => number): CanvasRenderingContext2D => {
        const height = Math.max(...pictures['1'].map((picture) => px(picture.image.naturalHeight)));
        const strip = createStrip(width, height);
        const count = Math.max(1, Math.round(width / (SPACING_1 * height)));
        for (let index = 0; index < count; index++) {
            const picture = pictures['1'][index % pictures['1'].length];
            const pictureWidth = px(picture.image.naturalWidth);
            const pictureHeight = px(picture.image.naturalHeight);
            drawWrapped(strip, picture.image, (index / count) * width - pictureWidth / 2, height - pictureHeight, pictureWidth, pictureHeight);
        }
        return strip;
    };

    /**
     * The overhead line turned by 90° around the vertical axis, so it stands across the tracks: the pole (the column
     * with the most solid pixels) at Z = 0 and the rest of the image, the arm, towards -Z over the train.
     */
    const buildMast = (picture: Picture, px: (value: number) => number, thickness: number): THREE.Group => {
        const width = px(picture.image.naturalWidth);
        const height = px(picture.image.naturalHeight);
        // A see-through column on both sides, so the walls of the edge columns aren't joined around the strip
        const strip = createStrip(width + 2, height);
        strip.drawImage(picture.image, 1, 0, width, height);
        const pixels = strip.getImageData(0, 0, width + 2, height).data;
        const solidCounts = Array.from({length: width + 2}, (_, column) => {
            let count = 0;
            for (let row = 0; row < height; row++) {
                count += pixels[(row * (width + 2) + column) * 4 + 3] >= SOLID_ALPHA ? 1 : 0;
            }
            return count;
        });
        const pole = solidCounts.indexOf(Math.max(...solidCounts));
        const band = buildBand(strip, straightBend(width + 2), thickness / 2, -thickness / 2, {flat: true});
        // Center of the pole on the X of the band
        const poleX = pole + 0.5 - (width + 2) / 2;
        const poleOnRight = poleX > 0;
        // Turned by -90° the right edge of the image comes to the front (+Z), by +90° the left one
        band.rotation.y = poleOnRight ? -Math.PI / 2 : Math.PI / 2;
        band.position.z = poleOnRight ? -poleX : poleX;
        const mast = new THREE.Group();
        mast.add(band);
        return mast;
    };

    const trainsOf = (track: number) => pictures['2'].filter((train) => train.track === track);

    const buildTracks = () => {
        // The tracks are as long as the longest one, at least MIN_TRACK_LENGTH, and no longer than a texture can be
        const maxWidth = renderer.capabilities.maxTextureSize;
        const naturalLength = Math.max(MIN_TRACK_LENGTH, ...TRACK_DIRECTIONS.map((_, track) =>
            trainsOf(track).reduce((sum, train) => sum + train.image.naturalWidth, 0)));
        const scale = Math.min(1, maxWidth / naturalLength);
        const px = (value: number) => Math.max(1, Math.round(value * scale));
        const length = Math.min(maxWidth, Math.max(px(MIN_TRACK_LENGTH), ...TRACK_DIRECTIONS.map((_, track) =>
            trainsOf(track).reduce((sum, train) => sum + px(train.image.naturalWidth), 0))));
        const bend = straightBend(length);
        const depth = (layer: LayerKey) => DEPTH[layer] * scale;

        // Every track from its front (+Z) to the back: the throw-ups pressed on the train, the train. The tracks go from
        // the back to the front, the gaps with the overhead lines are wider, the whole layout is centered on Z = 0.
        const trackDepth = depth('3') + depth('2');
        const gapAfter = (track: number) => MAST_GAPS.includes(track) ? 2 * px(MAST_CLEARANCE) : px(ROW_GAP);
        const layoutDepth = TRACK_DIRECTIONS.length * trackDepth
            + TRACK_DIRECTIONS.slice(0, -1).reduce<number>((sum, _, track) => sum + gapAfter(track), 0);
        let back = -layoutDepth / 2;
        const rows = TRACK_DIRECTIONS.map((_, track) => {
            const train = back + depth('2');
            const front = train + depth('3');
            const row = {back, train, throwup: front, front, pole: front + px(MAST_CLEARANCE)};
            back = front + gapAfter(track);
            return row;
        });

        // Both ends of the tracks, what runs over them is cut off and the cut is filled (`caps`)
        const clipping = [
            new THREE.Plane(new THREE.Vector3(1, 0, 0), length / 2),
            new THREE.Plane(new THREE.Vector3(-1, 0, 0), length / 2),
        ];
        const caps: (Cap | null)[] = [];
        const trainGroups = TRACK_DIRECTIONS.map((_, track) => {
            const trains = trainsOf(track);
            const group = new THREE.Group();
            content.add(group);
            if (trains.length === 0) {
                caps.push(null);
                return group;
            }
            const height = Math.max(...trains.map((train) => px(train.image.naturalHeight)));
            const strip = createStrip(length, height);
            let x = 0;
            trains.forEach((train) => {
                const width = px(train.image.naturalWidth);
                const pictureHeight = px(train.image.naturalHeight);
                strip.drawImage(train.image, x, height - pictureHeight, width, pictureHeight);
                x += width;
            });
            const lift = Math.round(TOOTH * scale);
            const band = buildBand(strip, bend, rows[track].train, rows[track].back, {lift, flat: true});
            band.traverse((object) => {
                if (object instanceof THREE.Mesh) {
                    (object.material as THREE.Material).clippingPlanes = clipping;
                }
            });
            // A second copy one length to the left: with the group shifted by 0 to `length`, the two always cover the track
            const copy = band.clone();
            copy.position.x = -length;
            group.add(band, copy);

            // The strip is periodic, so both ends cut through the same column; the two caps share it
            const cap = buildCap(strip, rows[track].train, rows[track].back, lift);
            const otherEnd = new THREE.Mesh(cap.mesh.geometry, cap.mesh.material);
            otherEnd.frustumCulled = false;
            cap.mesh.position.x = -length / 2;
            otherEnd.position.x = length / 2;
            content.add(cap.mesh, otherEnd);
            caps.push(cap);
            return group;
        });

        if (pictures['1'].length > 0) {
            // One band for every image, standing across the tracks with its pole at Z = 0 and the arm towards -Z;
            // the copies share its geometry, turned around they reach over the track in front
            const masts = pictures['1'].map((picture) => buildMast(picture, px, px(MAST_THICKNESS)));
            const height = Math.max(...pictures['1'].map((picture) => px(picture.image.naturalHeight)));
            const count = Math.max(1, Math.round(length / (SPACING_1 * height)));
            MAST_GAPS.forEach((gap) => {
                // Half of the masts of the gap reach over the track behind it, half over the one in front, in a random order:
                // the masts with the lower half of the random numbers are turned around
                const sides = Array.from({length: count}, (_, index) => lineChoice(`${gap}/${index}/side`));
                const ranks = sides.map((side) => sides.filter((other) => other < side).length);
                for (let index = 0; index < count; index++) {
                    const key = `${gap}/${index}`;
                    const copy = masts[Math.floor(lineChoice(`${key}/image`) * masts.length)].clone();
                    const shift = (lineChoice(`${key}/spot`) * 2 - 1) * MAST_JITTER;
                    copy.position.x = (index + 0.5 + shift) / count * length - length / 2;
                    copy.position.z = rows[gap].pole;
                    if (ranks[index] < count / 2) {
                        copy.rotation.y = Math.PI;
                    }
                    content.add(copy);
                }
            });
        }

        TRACK_DIRECTIONS.forEach((_, slot) => {
            const placed = pictures['3'].flatMap((throwup) => throwup.spots
                .filter((spot) => spot.slot === slot)
                .map((spot) => ({image: throwup.image, position: spot.position})));
            if (placed.length === 0) {
                return;
            }
            const height = Math.max(...placed.map(({image}) => px(image.naturalHeight)));
            const strip = createStrip(length, height);
            placed.forEach(({image, position}) => {
                const width = px(image.naturalWidth);
                const pictureHeight = px(image.naturalHeight);
                drawWrapped(strip, image, position * length - width / 2, height - pictureHeight, width, pictureHeight);
            });
            const band = buildBand(strip, bend, rows[slot].throwup, rows[slot].train, {flat: true});
            band.position.y = px(THROWUP_LIFT);
            content.add(band);
        });

        // The whole row belongs to its track when looking for the one under the cursor, as high as its tallest train
        trackBoxes = rows.map((row, track) => new THREE.Box3(
            new THREE.Vector3(-length / 2, 0, row.back),
            new THREE.Vector3(length / 2, Math.max(px(FIT_HEIGHT / 2), ...trainsOf(track).map((train) => px(train.image.naturalHeight))), row.front),
        ));
        const highlightDepth = depth('2') + 2 * px(HIGHLIGHT_MARGIN);
        highlightZ = rows.map((row) => (row.train + row.back) / 2);
        highlight = new THREE.Mesh(
            new THREE.PlaneGeometry(length, highlightDepth).rotateX(-Math.PI / 2),
            new THREE.MeshBasicMaterial({color: HIGHLIGHT_COLOR, transparent: true, opacity: HIGHLIGHT_OPACITY, depthWrite: false}),
        );
        // Just under the bottoms of the trains, so they don't fight over the same depth
        highlight.position.y = -0.5;
        highlight.visible = false;
        content.add(highlight);

        move = (delta) => {
            TRACK_DIRECTIONS.forEach((direction, track) => {
                const speed = direction * trackSpeedFactors[track] * Number(params.speedTracks) * scale;
                const offset = trackOffsets[track] + speed * delta;
                trackOffsets[track] = ((offset % length) + length) % length;
                trainGroups[track].position.x = trackOffsets[track];
                // Column of the strip at the ends, the same for both copies
                caps[track]?.show(length - trackOffsets[track]);
            });
        };

        fit(Math.hypot(length / 2, layoutDepth / 2, FIT_HEIGHT / 2), new THREE.Vector3(0, FIT_HEIGHT / 2, 0), CAMERA_ELEVATION.tracks);
    };

    const rebuild = () => {
        content.children.forEach(disposeGroup);
        content.clear();
        trackBoxes = [];
        highlight = null;
        move = () => {};

        const sceneKey: SceneKey = params.scene === 'tracks' ? 'tracks' : 'ring';
        if (sceneKey !== builtScene) {
            // Another scene starts from its own starting view
            builtScene = sceneKey;
            fittedSize = 0;
        }
        if (sceneKey === 'tracks') {
            buildTracks();
        } else {
            buildRing();
        }
    };

    /**
     * Keeps the whole scene (a sphere of `size` around `target`) in view. The first time from the starting angle,
     * later the camera keeps its direction and moves by as much as the scene grew, so a zoom of the user stays.
     */
    const fit = (size: number, target: THREE.Vector3, elevation: number) => {
        if (fittedSize === 0) {
            const halfFov = THREE.MathUtils.degToRad(CAMERA_FOV / 2);
            // The scene is centered in the part of the view the panel doesn't cover, so it has to fit that
            const freeAspect = Math.max(0.1, (container.clientWidth - viewInset.left) / Math.max(1, container.clientHeight));
            const halfFovHorizontal = Math.atan(Math.tan(halfFov) * freeAspect);
            const distance = size / Math.sin(Math.min(halfFov, halfFovHorizontal)) * 1.1;
            camera.position.set(0, Math.sin(elevation), Math.cos(elevation)).multiplyScalar(distance).add(target);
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

    // The picture is shifted so that its center lies in the middle of the part of the view right of the panel.
    // The frames of the page (9:16, 4:5) shift the same way (`centersRightOfPanel` in the registry).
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

    // Train dragged out of the gallery over the tracks: the track under the cursor is highlighted and gets it when dropped
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hit = new THREE.Vector3();
    const trackAt = (clientX: number, clientY: number): number | null => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.set((clientX - rect.left) / rect.width * 2 - 1, -(clientY - rect.top) / rect.height * 2 + 1);
        raycaster.setFromCamera(pointer, camera);
        // The nearest row the ray enters, so a train in front wins over the rows behind it
        let nearest: number | null = null;
        let nearestDistance = Infinity;
        trackBoxes.forEach((box, track) => {
            if (raycaster.ray.intersectBox(box, hit)) {
                const distance = hit.distanceTo(raycaster.ray.origin);
                if (distance < nearestDistance) {
                    nearest = track;
                    nearestDistance = distance;
                }
            }
        });
        return nearest;
    };
    const trainDragType = galleryTargetDragType('2');
    const isTrainDrag = (event: DragEvent) => builtScene === 'tracks' && (event.dataTransfer?.types.includes(trainDragType) ?? false);
    let hoveredTrack: number | null = null;
    let lastDragOver = 0;
    // Track the next dropped train goes to, set when it's dropped and used when its file is loaded
    let dropTrack: number | null = null;
    const handleDragOver = (event: DragEvent) => {
        if (isTrainDrag(event)) {
            hoveredTrack = trackAt(event.clientX, event.clientY);
            lastDragOver = performance.now();
        }
    };
    const handleDrop = (event: DragEvent) => {
        if (isTrainDrag(event)) {
            dropTrack = trackAt(event.clientX, event.clientY);
        }
        hoveredTrack = null;
    };
    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('drop', handleDrop);

    /** Track with the shortest trains, the first of them when more are equal */
    const shortestTrack = () => {
        const lengths = TRACK_DIRECTIONS.map((_, track) => trainsOf(track).reduce((sum, train) => sum + train.image.naturalWidth, 0));
        return lengths.indexOf(Math.min(...lengths));
    };

    const removePictures = (list: Picture[]) => list.forEach((picture) => URL.revokeObjectURL(picture.url));

    // Layers of the added images in the order they came, for "Remove last"
    let history: LayerKey[] = [];

    uploads.images = async (files, target) => {
        // The layer comes with the images from the tab of the gallery, the trains without one
        const layer = (target ?? '2') as LayerKey;
        const track = layer === '2' ? dropTrack : null;
        dropTrack = null;
        const loaded = await Promise.all(files.filter((file) => file.type.startsWith('image/')).map(loadPicture));
        for (const picture of loaded) {
            if (!picture) {
                continue;
            }
            if (layer === '2') {
                pictures['2'].push({...picture, track: track ?? shortestTrack()});
            } else if (layer === '3') {
                // Random spots, once – they stay there
                const spots = Array.from({length: THROWUP_COPIES}, () => ({
                    position: Math.random(),
                    slot: Math.floor(Math.random() * TRACK_DIRECTIONS.length),
                }));
                pictures['3'].push({...picture, spots});
            } else {
                pictures['1'].push(picture);
            }
            history.push(layer);
        }
        dirty = true;
    };

    actions.removeLast = () => {
        const layer = history.pop();
        const removed = layer ? pictures[layer].pop() : undefined;
        if (removed) {
            removePictures([removed]);
            dirty = true;
        }
    };

    const clearLayer = (layer: LayerKey) => {
        removePictures(pictures[layer]);
        pictures[layer] = [];
        history = history.filter((item) => item !== layer);
        dirty = true;
    };
    actions.clear1 = () => clearLayer('1');
    actions.clear2 = () => clearLayer('2');
    actions.clear3 = () => clearLayer('3');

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

        // The geometry is rebuilt when the images or the scene change, the other controls are read every frame
        if (dirty || (params.scene === 'tracks' ? 'tracks' : 'ring') !== builtScene) {
            dirty = false;
            rebuild();
        }

        move(delta);

        if (highlight) {
            const shown = hoveredTrack !== null && performance.now() - lastDragOver < HIGHLIGHT_HOLD_MS;
            highlight.visible = shown;
            if (shown) {
                highlight.position.z = highlightZ[hoveredTrack!];
            }
        }

        applyViewOffset();
        renderer.setClearColor(params.background);
        controls.update();
        renderer.render(scene, camera);
    });

    return () => {
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        window.removeEventListener('dragover', handleDragOver);
        window.removeEventListener('drop', handleDrop);
        controls.dispose();
        disposeGroup(content);
        removePictures([...pictures['1'], ...pictures['2'], ...pictures['3']]);
        renderer.dispose();
        renderer.domElement.remove();
        delete uploads.images;
        delete actions.removeLast;
        delete actions.clear1;
        delete actions.clear2;
        delete actions.clear3;
        delete actions.downloadPng;
    };
};

export default sketch;
