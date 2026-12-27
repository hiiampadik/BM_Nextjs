'use client'
import React, {FunctionComponent, useContext, useEffect, useId, useLayoutEffect, useRef, useState} from 'react';
import Link from 'next/link';
import styles from './index.module.scss';
import {useLocalizeHref} from '@/utils/locale';
import {CursorContext, CursorSVG} from '@/components/CustomStyles';

// Keep in sync with $breakpoint-smallscreen-min – the two-column layout
const TWO_COLUMN_QUERY = '(min-width: 1025px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

// px per second
const SPEED = 110;
// degrees per second, negative = counter-clockwise
const SPIN = -40;
// Gap between the circle and the edges of the left half
const INSET = 8;

// Runs around the whole circle; the trailing spaces separate its end from its start
const RING_TEXT = 'Playground    ';
// Glyphs stand outward from the path: cap height of PPNeueMontrealMono plus a gap to the border, in em
const CAP_HEIGHT = 0.75;
const BORDER_GAP = 0.7;

interface Ring {
    /** Radius of the text path */
    readonly radius: number;
    /** Outer size of the link */
    readonly size: number;
}

/**
 * Large round Playground link that drifts over the left half of the page (the About column)
 * and bounces off its edges like the DVD screensaver, spinning as it goes.
 * Only shown in the two-column layout; it stops while hovered so it can be clicked.
 */
const BouncingPlayground: FunctionComponent = () => {
    const ref = useRef<HTMLAnchorElement>(null);
    const hovered = useRef(false);
    const measureRef = useRef<HTMLSpanElement>(null);
    const placeRef = useRef<() => void>(undefined);
    const pathId = useId();
    const [ring, setRing] = useState<Ring>();

    // The length of the spaced-out text is the circumference of the path, which sets the size of the circle
    useLayoutEffect(() => {
        const measure = measureRef.current;
        if (!measure) {
            return;
        }
        const update = () => {
            const fontSize = parseFloat(getComputedStyle(measure).fontSize);
            const radius = measure.getBoundingClientRect().width / (2 * Math.PI);
            setRing({radius, size: Math.ceil(2 * (radius + (CAP_HEIGHT + BORDER_GAP) * fontSize))});
        };
        update();
        document.fonts?.ready.then(update);
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    // Keeps the circle inside the left half when its size changes
    useEffect(() => placeRef.current?.(), [ring]);
    const localizeHref = useLocalizeHref();
    const {setCursorType} = useContext(CursorContext);

    useEffect(() => {
        const element = ref.current;
        if (!element) {
            return;
        }

        const twoColumn = window.matchMedia(TWO_COLUMN_QUERY);
        const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);

        let x = 0;
        let y = 0;
        let angle = 0;
        // Random diagonal direction, never too close to horizontal or vertical
        const heading = (Math.PI / 6 + Math.random() * Math.PI / 6) + Math.floor(Math.random() * 4) * Math.PI / 2;
        let vx = Math.cos(heading) * SPEED;
        let vy = Math.sin(heading) * SPEED;
        let frame: number | undefined;
        let last: number | undefined;
        let placed = false;

        const bounds = () => {
            const size = element.offsetWidth;
            return {
                maxX: Math.max(INSET, window.innerWidth / 2 - size - INSET),
                maxY: Math.max(INSET, window.innerHeight - size - INSET),
            };
        };

        const render = () => {
            element.style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg)`;
        };

        const place = () => {
            const {maxX, maxY} = bounds();
            if (!placed && element.offsetWidth > 0) {
                x = (INSET + maxX) / 2;
                y = (INSET + maxY) / 2;
                placed = true;
            }
            x = Math.min(Math.max(x, INSET), maxX);
            y = Math.min(Math.max(y, INSET), maxY);
            render();
        };

        const tick = (time: number) => {
            // Clamped so a backgrounded tab does not make it jump across the screen
            const dt = last === undefined ? 0 : Math.min(time - last, 50) / 1000;
            last = time;

            if (!hovered.current) {
                const {maxX, maxY} = bounds();
                x += vx * dt;
                y += vy * dt;
                angle = (angle + SPIN * dt) % 360;

                if (x <= INSET) {
                    x = INSET;
                    vx = Math.abs(vx);
                } else if (x >= maxX) {
                    x = maxX;
                    vx = -Math.abs(vx);
                }
                if (y <= INSET) {
                    y = INSET;
                    vy = Math.abs(vy);
                } else if (y >= maxY) {
                    y = maxY;
                    vy = -Math.abs(vy);
                }
                render();
            }

            frame = requestAnimationFrame(tick);
        };

        const stop = () => {
            if (frame !== undefined) {
                cancelAnimationFrame(frame);
                frame = undefined;
            }
            last = undefined;
        };

        const update = () => {
            stop();
            if (!twoColumn.matches) {
                return;
            }
            place();
            if (!reducedMotion.matches) {
                frame = requestAnimationFrame(tick);
            }
        };

        placeRef.current = place;
        update();
        twoColumn.addEventListener('change', update);
        reducedMotion.addEventListener('change', update);
        window.addEventListener('resize', place);

        return () => {
            stop();
            twoColumn.removeEventListener('change', update);
            reducedMotion.removeEventListener('change', update);
            window.removeEventListener('resize', place);
            placeRef.current = undefined;
        };
    }, []);

    return (
        <Link ref={ref}
              href={localizeHref('/playground')}
              className={styles.bouncingPlayground}
              aria-label="Playground"
              style={ring ? {width: ring.size, height: ring.size} : {visibility: 'hidden'}}
              onMouseEnter={() => {
                  hovered.current = true;
                  setCursorType(CursorSVG.PLAYGROUND);
              }}
              onMouseLeave={() => {
                  hovered.current = false;
                  setCursorType(undefined);
              }}
        >
            <span ref={measureRef} className={styles.ringMeasure} aria-hidden={true}>{RING_TEXT}</span>
            {ring && (
                <svg viewBox={`0 0 ${ring.size} ${ring.size}`} aria-hidden={true}>
                    {/* Clockwise from the top, so the letters stand on the outside of the path */}
                    <path id={pathId}
                          fill="none"
                          d={`M ${ring.size / 2} ${ring.size / 2 - ring.radius}
                              A ${ring.radius} ${ring.radius} 0 1 1 ${ring.size / 2} ${ring.size / 2 + ring.radius}
                              A ${ring.radius} ${ring.radius} 0 1 1 ${ring.size / 2} ${ring.size / 2 - ring.radius}`}
                    />
                    <text>
                        <textPath href={`#${pathId}`}>{RING_TEXT}</textPath>
                    </text>
                </svg>
            )}
        </Link>
    );
};

export default BouncingPlayground;
