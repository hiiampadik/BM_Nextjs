import type {Sketch} from '../../types';

interface PermissionRequestable {
    requestPermission?: () => Promise<'granted' | 'denied'>;
}

const sketch: Sketch = (p, {container}) => {
    const playIcon = new Image();
    playIcon.src = '/play.svg';

    let rate: { x: number, y: number, z: number } | null = null;

    const needsPermission = typeof (DeviceMotionEvent as PermissionRequestable).requestPermission === 'function';
    let permission: 'unknown' | 'granted' | 'denied' = needsPermission ? 'unknown' : 'granted';

    const listeners = new AbortController();
    const remove = p.remove.bind(p);
    p.remove = () => {
        listeners.abort();
        remove();
    };

    window.addEventListener('devicemotion', (event) => {
        const r = event.rotationRate;
        if (r?.alpha == null || r.beta == null || r.gamma == null) {
            return;
        }
        rate = {x: r.beta, y: r.gamma, z: r.alpha};
    }, {signal: listeners.signal});

    p.setup = async () => {
        await Promise.all([playIcon.decode(), document.fonts.load('500 14px PPNeueMontrealMono')]);
        const canvas = p.createCanvas(container.clientWidth, container.clientHeight);

        canvas.elt.addEventListener('click', () => {
            if (permission !== 'unknown') {
                return;
            }
            (DeviceMotionEvent as PermissionRequestable).requestPermission!()
                .then((state) => permission = state, () => permission = 'denied');
        }, {signal: listeners.signal});

        p.textAlign(p.CENTER, p.CENTER);
    };

    p.draw = () => {
        p.background(0);

        if (permission === 'unknown') {
            const size = Math.min(p.width, p.height) / 5;
            (p.drawingContext as CanvasRenderingContext2D).drawImage(playIcon, (p.width - size) / 2, (p.height - size) / 2, size, size);
            return;
        }

        p.fill(255);

        if (permission === 'denied' || !rate) {
            p.textFont('PPNeueMontrealMono');
            p.textWeight(500);
            p.textSize(14);
            p.text(permission === 'denied' ? 'Gyroscope access denied' : 'No gyroscope data', p.width / 2, p.height / 2);
            return;
        }

        const format = (value: number) => value.toFixed(1).padStart(7);
        p.textFont('monospace');
        p.textWeight(400);
        p.textSize(Math.min(p.width, p.height) / 14);
        p.text(`x ${format(rate.x)} °/s\ny ${format(rate.y)} °/s\nz ${format(rate.z)} °/s`, p.width / 2, p.height / 2);
    };

    p.windowResized = () => {
        p.resizeCanvas(container.clientWidth, container.clientHeight);
    };
};

export default sketch;
