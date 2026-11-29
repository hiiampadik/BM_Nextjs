import type {Sketch} from '../../types';

const sketch: Sketch = (p, {container}) => {
    p.setup = () => {
        p.createCanvas(container.clientWidth, container.clientHeight);
    };
    p.draw = () => {
        p.background(0);
        p.circle(p.mouseX, p.mouseY, 40);
    };
    p.windowResized = () => {
        p.resizeCanvas(container.clientWidth, container.clientHeight);
    };
};

export default sketch;