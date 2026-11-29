import type p5 from 'p5';

export type SensorPermission = 'unknown' | 'granted' | 'denied';

export interface Sensor<T> {
    /** Latest reading, null until the first event arrives */
    readonly value: T | null;
    readonly permission: SensorPermission;
    /**
     * Call from p.setup right after createCanvas. Loads the play icon and the label font
     * and asks for permission when the canvas is tapped.
     */
    setup(canvas: { elt: HTMLElement }): Promise<void>;
    /**
     * Draws the play icon, the denied message or the no-data message, whichever applies.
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

export const createDeviceMotion = (p: p5): Sensor<RotationRate> =>
    createSensor(p, 'devicemotion', DeviceMotionEvent as PermissionRequestable, 'gyroscope', (event) => {
        const r = event.rotationRate;
        if (r?.alpha == null || r.beta == null || r.gamma == null) {
            return null;
        }
        // alpha is around z, beta around x, gamma around y
        return {x: r.beta, y: r.gamma, z: r.alpha};
    });

export const createDeviceOrientation = (p: p5): Sensor<Tilt> =>
    createSensor(p, 'deviceorientation', DeviceOrientationEvent as PermissionRequestable, 'orientation', (event) => {
        if (event.beta == null || event.gamma == null) {
            return null;
        }
        return {x: event.gamma, y: event.beta};
    });

/** Same look as the canvas size label (components/Playground/SketchCanvas.module.scss) */
export const LABEL_FONT = 'PPNeueMontrealMono';

interface PermissionRequestable {
    requestPermission?: () => Promise<'granted' | 'denied'>;
}

function createSensor<K extends 'devicemotion' | 'deviceorientation', T>(
    p: p5,
    eventName: K,
    eventClass: PermissionRequestable,
    name: string,
    read: (event: WindowEventMap[K]) => T | null,
): Sensor<T> {
    let value: T | null = null;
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

    return {
        get value() {
            return value;
        },
        get permission() {
            return permission;
        },

        async setup(canvas) {
            // Canvas uses a web font only once it's loaded
            await Promise.all([playIcon.decode(), document.fonts.load(`500 14px ${LABEL_FONT}`)]);

            // Click, not pointerdown – Safari counts it as a user gesture for touch too
            canvas.elt.addEventListener('click', () => {
                if (permission !== 'unknown') {
                    return;
                }
                eventClass.requestPermission!()
                    .then((state) => permission = state, () => permission = 'denied');
            }, {signal: listeners.signal});
        },

        drawState() {
            if (permission === 'granted' && value) {
                return false;
            }

            if (permission === 'unknown') {
                // Drawn through the 2D context – p.image would scale a bitmap of the SVG and blur it
                const size = Math.min(p.width, p.height) / 5;
                (p.drawingContext as CanvasRenderingContext2D)
                    .drawImage(playIcon, (p.width - size) / 2, (p.height - size) / 2, size, size);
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
