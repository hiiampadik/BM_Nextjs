import type {Sketch} from '../../types';
import {createDeviceMotion} from '../../lib/sensors';
import {tileDimensions} from '../../lib/grid';

const sketch: Sketch = (p, {container, params}) => {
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

        // Tiles keep their size, so the last column and row are cut off by the canvas edge.
        // The ratio slider shrinks the width (left) or the height (right), anything but 1 breaks the 1:1 ratio.
        const {tileWidth, tileHeight} = tileDimensions(params);
        p.noFill();
        p.stroke(30);
        p.strokeWeight(1);
        for (let xStep = tileWidth; xStep < p.width; xStep += tileWidth) {
            p.line(xStep, 0, xStep, p.height);
        }
        for (let yStep = tileHeight; yStep < p.height; yStep += tileHeight) {
            p.line(0, yStep, p.width, yStep);
        }

        const rate = motion.value!;
        const format = (value: number) => value.toFixed(1).padStart(7);
        p.noStroke();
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
