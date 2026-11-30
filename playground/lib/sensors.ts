import type p5 from 'p5';

export type SensorPermission = 'unknown' | 'granted' | 'denied';

export interface Sensor<T> {
    /** Latest reading, null until the first event arrives */
    readonly value: T | null;
    /** Where `value` comes from: the device, the pointer fallback, or nowhere yet */
    readonly source: 'device' | 'pointer' | null;
    readonly permission: SensorPermission;
    /**
     * Call from p.setup right after createCanvas. Loads the play icon and the label font
     * and asks for permission when the canvas is tapped.
     */
    setup(canvas: { elt: HTMLElement }): Promise<void>;
    /**
     * Draws the play icon, the denied message or the no-data message, whichever applies.
     * While a granted sensor is still waiting for its first reading, nothing is drawn.
     * Returns false once there is a value to draw, so a sketch can do `if (sensor.drawState()) return;`.
     */
    drawState(): boolean;
}

/** Rotation rate around the device axes in °/s – the raw gyroscope. */
export interface RotationRate {
    readonly x: number;
    readonly y: number;
    readonly z: number;
}

/** Tilt in degrees: x = left-to-right (gamma), y = front-to-back (beta). */
export interface Tilt {
    readonly x: number;
    readonly y: number;
}

/** Without a gyroscope, the rotation rate comes from the pointer – mouse movement, or a finger dragged over the canvas. */
export const createDeviceMotion = (p: p5): Sensor<RotationRate> =>
    createSensor(p, 'devicemotion', eventClass('DeviceMotionEvent'), 'gyroscope', (event) => {
        const r = event.rotationRate;
        if (r?.alpha == null || r.beta == null || r.gamma == null) {
            return null;
        }
        // alpha is around z, beta around x, gamma around y
        return {x: r.beta, y: r.gamma, z: r.alpha};
    }, pointerRotationRate);

/** Without an orientation sensor, the tilt comes from where the pointer is – the mouse, or a finger pressing the canvas. */
export const createDeviceOrientation = (p: p5): Sensor<Tilt> =>
    createSensor(p, 'deviceorientation', eventClass('DeviceOrientationEvent'), 'orientation', (event) => {
        if (event.beta == null || event.gamma == null) {
            return null;
        }
        return {x: event.gamma, y: event.beta};
    }, pointerTilt);

/** Same look as the canvas size label (components/Playground/SketchCanvas.module.scss) */
export const LABEL_FONT = 'PPNeueMontrealMono';

// How long a granted sensor may stay silent before the fallback takes over. Desktop browsers
// expose the event classes but never send the events, or send them with nulls.
const NO_DATA_TIMEOUT = 1000;

interface PermissionRequestable {
    requestPermission?: () => Promise<'granted' | 'denied'>;
}

// Some browsers don't have the event classes at all
const eventClass = (name: 'DeviceMotionEvent' | 'DeviceOrientationEvent'): PermissionRequestable =>
    (window as unknown as Record<string, PermissionRequestable | undefined>)[name] ?? {};

/** Starts listening on the canvas and returns a reader of the current value. */
type Fallback<T> = (canvas: HTMLElement, signal: AbortSignal) => () => T;

interface Point {
    readonly x: number;
    readonly y: number;
}

/**
 * Follows the mouse while it hovers over the canvas and a finger while it presses it.
 * `move` gets the previous position of the same pointer, null for its first move.
 */
function trackPointer(
    canvas: HTMLElement,
    signal: AbortSignal,
    move: (event: PointerEvent, last: Point | null) => void,
    end: () => void = () => {},
) {
    const positions = new Map<number, Point>();

    // Otherwise dragging a finger over the canvas scrolls the page
    canvas.style.touchAction = 'none';

    canvas.addEventListener('pointerdown', (event) => {
        positions.set(event.pointerId, {x: event.clientX, y: event.clientY});
        // A tap moves nothing, but the finger is already there
        move(event, null);
    }, {signal});

    canvas.addEventListener('pointermove', (event) => {
        const last = positions.get(event.pointerId) ?? null;
        positions.set(event.pointerId, {x: event.clientX, y: event.clientY});
        move(event, last);
    }, {signal});

    const forget = (event: PointerEvent) => {
        if (positions.delete(event.pointerId) && positions.size === 0) {
            end();
        }
    };
    // A mouse or a pen keeps hovering after a click, only a lifted finger is gone
    canvas.addEventListener('pointerup', (event) => {
        if (event.pointerType === 'touch') {
            forget(event);
        }
    }, {signal});
    canvas.addEventListener('pointercancel', forget, {signal});
    canvas.addEventListener('pointerleave', forget, {signal});
}

// Time constant of the pointer smoothing and of the return to rest once the pointer stops or leaves
const POINTER_SMOOTHING = 60;
// Moving the pointer across the whole canvas counts as turning the device by this much
const DEGREES_PER_CANVAS = 180;
// Tilt with the pointer at the edge of the canvas' inscribed circle, i.e. where the vial ends
const POINTER_EDGE_TILT = 45;

const pointerRotationRate: Fallback<RotationRate> = (canvas, signal) => {
    // Rate in °/s: horizontal movement turns around y, vertical around x
    let rate = {x: 0, y: 0};
    let lastTime = 0;

    const decay = (now: number) => Math.exp(-Math.max(0, now - lastTime) / POINTER_SMOOTHING);

    trackPointer(canvas, signal, (event, last) => {
        const dt = event.timeStamp - lastTime;
        if (!last || dt <= 0) {
            return;
        }

        const degreesPerPixel = DEGREES_PER_CANVAS / canvas.clientWidth;
        const sample = {
            x: (event.clientY - last.y) * degreesPerPixel / dt * 1000,
            y: (event.clientX - last.x) * degreesPerPixel / dt * 1000,
        };
        // Exponential smoothing that doesn't depend on the event rate – mice report up to 1000 times per second
        const keep = decay(event.timeStamp);
        rate = {x: rate.x * keep + sample.x * (1 - keep), y: rate.y * keep + sample.y * (1 - keep)};
        lastTime = event.timeStamp;
    });

    return () => {
        const keep = decay(performance.now());
        return {x: rate.x * keep, y: rate.y * keep, z: 0};
    };
};

const pointerTilt: Fallback<Tilt> = (canvas, signal) => {
    // The tilt eases from `from` to `to` – no jumps when the mouse enters or a finger lifts
    let from: Tilt = {x: 0, y: 0};
    let to: Tilt = {x: 0, y: 0};
    let changedAt = 0;

    const at = (now: number): Tilt => {
        const keep = Math.exp(-Math.max(0, now - changedAt) / POINTER_SMOOTHING);
        return {x: to.x + (from.x - to.x) * keep, y: to.y + (from.y - to.y) * keep};
    };
    const aim = (target: Tilt) => {
        const now = performance.now();
        from = at(now);
        to = target;
        changedAt = now;
    };

    // The pointer presses its side down: on the right it tilts the right edge down (x > 0),
    // at the bottom the bottom edge (y > 0), the same as gamma and beta
    trackPointer(canvas, signal, (event) => {
        const rect = canvas.getBoundingClientRect();
        const degreesPerPixel = POINTER_EDGE_TILT / (Math.min(rect.width, rect.height) / 2);
        const clamp = (value: number) => Math.max(-90, Math.min(90, value));
        aim({
            x: clamp((event.clientX - rect.left - rect.width / 2) * degreesPerPixel),
            y: clamp((event.clientY - rect.top - rect.height / 2) * degreesPerPixel),
        });
    }, () => aim({x: 0, y: 0}));

    return () => at(performance.now());
};

function createSensor<K extends 'devicemotion' | 'deviceorientation', T>(
    p: p5,
    eventName: K,
    eventClass: PermissionRequestable,
    name: string,
    read: (event: WindowEventMap[K]) => T | null,
    fallback?: Fallback<T>,
): Sensor<T> {
    let value: T | null = null;
    let readFallback: (() => T) | null = null;
    // iOS Safari sends the events only after permission, which can be requested only from a tap
    let permission: SensorPermission = typeof eventClass.requestPermission === 'function' ? 'unknown' : 'granted';

    const playIcon = new Image();
    playIcon.src = '/play.svg';

    // The window listener would outlive p.remove() – abort it together with the sketch
    const listeners = new AbortController();
    const remove = p.remove.bind(p);
    p.remove = () => {
        listeners.abort();
        remove();
    };

    window.addEventListener(eventName, (event) => {
        value = read(event) ?? value;
    }, {signal: listeners.signal});

    // Real readings win over the fallback, even when they start arriving late
    const current = () => value ?? readFallback?.() ?? null;

    // True once a granted sensor stayed silent for NO_DATA_TIMEOUT, i.e. there is no source of data to wait for
    let waitedForData = false;

    const startFallbackTimer = (canvas: HTMLElement) => {
        setTimeout(() => {
            if (listeners.signal.aborted) {
                return;
            }
            if (value === null && fallback) {
                readFallback = fallback(canvas, listeners.signal);
            }
            waitedForData = true;
        }, NO_DATA_TIMEOUT);
    };

    return {
        get value() {
            return current();
        },
        get source() {
            return value !== null ? 'device' : readFallback ? 'pointer' : null;
        },
        get permission() {
            return permission;
        },

        async setup(canvas) {
            // Canvas uses a web font only once it's loaded
            await Promise.all([playIcon.decode(), document.fonts.load(`500 14px ${LABEL_FONT}`)]);

            if (permission === 'granted') {
                startFallbackTimer(canvas.elt);
            }

            // Click, not pointerdown – Safari counts it as a user gesture for touch too
            canvas.elt.addEventListener('click', () => {
                if (permission !== 'unknown') {
                    return;
                }
                eventClass.requestPermission!()
                    .then((state) => {
                        permission = state;
                        if (state === 'granted') {
                            startFallbackTimer(canvas.elt);
                        }
                    }, () => permission = 'denied');
            }, {signal: listeners.signal});
        },

        drawState() {
            if (permission === 'granted' && current()) {
                return false;
            }

            if (permission === 'unknown') {
                // Drawn through the 2D context – p.image would scale a bitmap of the SVG and blur it
                const size = Math.min(p.width, p.height) / 7;
                (p.drawingContext as CanvasRenderingContext2D)
                    .drawImage(playIcon, (p.width - size) / 2, (p.height - size) / 2, size, size);
                return true;
            }

            // Still waiting for the first event – an empty canvas instead of a message that may turn out wrong
            if (permission === 'granted' && !waitedForData) {
                return true;
            }

            p.push();
            p.noStroke();
            p.fill(255);
            p.textAlign(p.CENTER, p.CENTER);
            p.textFont(LABEL_FONT);
            p.textWeight(500);
            p.textSize(14);
            const capitalized = name[0].toUpperCase() + name.slice(1);
            p.text(permission === 'denied' ? `${capitalized} access denied` : `No ${name} data`, p.width / 2, p.height / 2);
            p.pop();
            return true;
        },
    };
}
