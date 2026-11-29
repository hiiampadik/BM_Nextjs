import type {Sketch} from '../../types';
import {createDeviceMotion} from '../../lib/sensors';

const sketch: Sketch = (p, {container}) => {
    const motion = createDeviceMotion(p);

    p.setup = async () => {
        const canvas = p.createCanvas(container.clientWidth, container.clientHeight);
        await motion.setup(canvas);
        p.textAlign(p.CENTER, p.CENTER);
    };

    p.draw = () => {
        p.background(0);
        if (motion.drawState()) {
            return;
        }

        const rate = motion.value!;
        const format = (value: number) => value.toFixed(1).padStart(7);
        p.fill(255);
        p.textFont('monospace');
        p.textSize(Math.min(p.width, p.height) / 14);
        p.text(`x ${format(rate.x)} °/s\ny ${format(rate.y)} °/s\nz ${format(rate.z)} °/s`, p.width / 2, p.height / 2);
    };

    p.windowResized = () => {
        p.resizeCanvas(container.clientWidth, container.clientHeight);
    };
};

export default sketch;
