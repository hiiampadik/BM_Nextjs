import type {Sketch} from '../../types';
import {createDeviceOrientation, LABEL_FONT} from '../../lib/sensors';

// Tilt at which the bubble reaches the edge of the vial
const MAX_TILT = 45;
// Within this tilt the device counts as level
const LEVEL_TOLERANCE = 1;

const sketch: Sketch = (p, {container, params}) => {
    const orientation = createDeviceOrientation(p);

    p.setup = async () => {
        const canvas = p.createCanvas(container.clientWidth, container.clientHeight);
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

        const tilt = orientation.value!;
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
        p.fill(params.color);
        p.circle(cx + dx, cy + dy, bubbleRadius * 2);
        p.fill(255);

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
