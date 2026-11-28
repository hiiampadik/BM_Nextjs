import type {Sketch} from '../../types';

const PARTICLE_COUNT = 1800;
const NOISE_SCALE = 0.0022;
const SPEED = 1.6;
const MOUSE_RADIUS = 140;

interface Particle {
    x: number;
    y: number;
}

const sketch: Sketch = (p, {container}) => {
    let particles: Particle[] = [];
    let time = 0;

    const spawn = (): Particle => ({x: p.random(p.width), y: p.random(p.height)});

    const reset = () => {
        p.noiseSeed(p.random(100000));
        p.background(0);
        particles = Array.from({length: PARTICLE_COUNT}, spawn);
    };

    const mouseInside = () => p.mouseX >= 0 && p.mouseX <= p.width && p.mouseY >= 0 && p.mouseY <= p.height;

    p.setup = () => {
        p.createCanvas(container.clientWidth, container.clientHeight);
        reset();
    };

    p.draw = () => {
        // Průhledný obdélník přes předchozí snímek = stopy, které pomalu mizí.
        p.noStroke();
        p.fill(0, 14);
        p.rect(0, 0, p.width, p.height);

        p.stroke(255, 140);
        p.strokeWeight(1);

        const repel = mouseInside();

        for (const particle of particles) {
            const angle = p.noise(particle.x * NOISE_SCALE, particle.y * NOISE_SCALE, time) * p.TWO_PI * 2;
            let vx = Math.cos(angle) * SPEED;
            let vy = Math.sin(angle) * SPEED;

            if (repel) {
                const dx = particle.x - p.mouseX;
                const dy = particle.y - p.mouseY;
                const dist = Math.hypot(dx, dy);
                if (dist < MOUSE_RADIUS && dist > 0) {
                    const force = (1 - dist / MOUSE_RADIUS) * 4;
                    vx += (dx / dist) * force;
                    vy += (dy / dist) * force;
                }
            }

            const nx = particle.x + vx;
            const ny = particle.y + vy;
            p.line(particle.x, particle.y, nx, ny);

            if (nx < 0 || nx > p.width || ny < 0 || ny > p.height) {
                Object.assign(particle, spawn());
            } else {
                particle.x = nx;
                particle.y = ny;
            }
        }

        time += 0.0015;
    };

    // V instance módu chodí mousePressed z celého okna — klik mimo canvas ignorujeme.
    p.mousePressed = () => {
        if (mouseInside()) {
            reset();
        }
    };

    p.windowResized = () => {
        p.resizeCanvas(container.clientWidth, container.clientHeight);
        reset();
    };
};

export default sketch;
