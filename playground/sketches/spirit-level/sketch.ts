import type {Sketch} from '../../types';

interface PermissionRequestable {
    requestPermission?: () => Promise<'granted' | 'denied'>;
}

// Tilt at which the bubble reaches the edge of the vial
const MAX_TILT = 45;
// Within this tilt the device counts as level
const LEVEL_TOLERANCE = 1;

const sketch: Sketch = (p, {container}) => {
    const playIcon = new Image();
    playIcon.src = '/play.svg';

    // Degrees, from deviceorientation: beta = front-to-back tilt, gamma = left-to-right tilt
    let tilt: { x: number, y: number } | null = null;

    // iOS Safari sends deviceorientation only after permission, which can be requested only from a tap
    const needsPermission = typeof (DeviceOrientationEvent as PermissionRequestable).requestPermission === 'function';
    let permission: 'unknown' | 'granted' | 'denied' = needsPermission ? 'unknown' : 'granted';

    // The window listener would outlive p.remove() – abort it together with the sketch
    const listeners = new AbortController();
    const remove = p.remove.bind(p);
    p.remove = () => {
        listeners.abort();
        remove();
    };

    window.addEventListener('deviceorientation', (event) => {
        if (event.beta == null || event.gamma == null) {
            return;
        }
        tilt = {x: event.gamma, y: event.beta};
    }, {signal: listeners.signal});

    p.setup = async () => {
        await Promise.all([playIcon.decode(), document.fonts.load('500 14px PPNeueMontrealMono')]);
        const canvas = p.createCanvas(container.clientWidth, container.clientHeight);

        canvas.elt.addEventListener('click', () => {
            if (permission !== 'unknown') {
                return;
            }
            (DeviceOrientationEvent as PermissionRequestable).requestPermission!()
                .then((state) => permission = state, () => permission = 'denied');
        }, {signal: listeners.signal});

        p.textAlign(p.CENTER, p.CENTER);
        p.textFont('PPNeueMontrealMono');
        p.textWeight(500);
        p.textSize(14);
    };

    p.draw = () => {
        p.background(0);

        if (permission === 'unknown') {
            const size = Math.min(p.width, p.height) / 5;
            (p.drawingContext as CanvasRenderingContext2D).drawImage(playIcon, (p.width - size) / 2, (p.height - size) / 2, size, size);
            return;
        }

        if (permission === 'denied' || !tilt) {
            p.noStroke();
            p.fill(255);
            p.text(permission === 'denied' ? 'Orientation access denied' : 'No orientation data', p.width / 2, p.height / 2);
            return;
        }

        const cx = p.width / 2;
        const cy = p.height / 2;
        const radius = Math.min(p.width, p.height) * 0.35;
        const bubbleRadius = radius / 6;
        const isLevel = Math.abs(tilt.x) < LEVEL_TOLERANCE && Math.abs(tilt.y) < LEVEL_TOLERANCE;

        // Vial with a crosshair and the target ring in the middle
        p.noFill();
        p.stroke(255);
        p.strokeWeight(1);
        p.circle(cx, cy, radius * 2);
        p.circle(cx, cy, bubbleRadius * 2.4);
        p.line(cx - radius, cy, cx + radius, cy);
        p.line(cx, cy - radius, cx, cy + radius);

        // The bubble floats to the higher side, i.e. against the tilt, and stays inside the vial
        let dx = -tilt.x / MAX_TILT * (radius - bubbleRadius);
        let dy = -tilt.y / MAX_TILT * (radius - bubbleRadius);
        const distance = Math.hypot(dx, dy);
        if (distance > radius - bubbleRadius) {
            dx *= (radius - bubbleRadius) / distance;
            dy *= (radius - bubbleRadius) / distance;
        }
        p.noStroke();
        p.fill(255);
        p.circle(cx + dx, cy + dy, bubbleRadius * 2);

        const format = (value: number) => `${value.toFixed(1)}°`;
        p.text(
            isLevel ? 'Level' : `x ${format(tilt.x)}   y ${format(tilt.y)}`,
            cx,
            cy + radius + Math.max(24, radius * 0.15),
        );
    };

    p.windowResized = () => {
        p.resizeCanvas(container.clientWidth, container.clientHeight);
    };
};

export default sketch;
