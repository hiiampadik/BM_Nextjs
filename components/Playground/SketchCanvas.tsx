'use client'
import React, {FunctionComponent, useEffect, useRef, useState} from 'react';
import type p5 from 'p5';
import {defaultParams, type PlaygroundEntry} from '@/playground/types';
import {mountSketch} from '@/playground/mount';
import styles from './SketchCanvas.module.scss';

interface SketchCanvasProps {
    readonly entry: PlaygroundEntry;
    /** Values of `entry.controls`; defaults when left out */
    readonly params?: Readonly<Record<string, string>>;
    readonly className?: string;
}

const SketchCanvas: FunctionComponent<SketchCanvasProps> = ({entry, params, className}) => {
    const containerRef = useRef<HTMLDivElement>(null);

    // The sketch keeps reading this one object (ctx.params), new values are copied into it
    // instead of restarting the sketch
    const liveParams = useRef<Record<string, string>>({...defaultParams(entry), ...params});
    useEffect(() => {
        Object.assign(liveParams.current, params);
    }, [params]);
    const [error, setError] = useState<string | null>(null);
    const [size, setSize] = useState<{width: number, height: number} | null>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return;
        }

        let instance: p5 | undefined;
        let cancelled = false;
        setError(null);
        setSize(null);

        // Sketches create and resize their canvas on their own (p.createCanvas in an async setup,
        // p.resizeCanvas), so the label watches for the canvas element and follows its size
        const resizeObserver = new ResizeObserver(([{contentRect}]) => {
            setSize({width: Math.round(contentRect.width), height: Math.round(contentRect.height)});
        });
        const mutationObserver = new MutationObserver(() => {
            const canvas = container.querySelector('canvas');
            resizeObserver.disconnect();
            if (canvas) {
                resizeObserver.observe(canvas);
            }
        });
        mutationObserver.observe(container, {childList: true});

        mountSketch(entry, container, {friendlyErrors: process.env.NODE_ENV !== 'production', params: liveParams.current})
            .then((created) => {
                if (cancelled) {
                    created.remove();
                } else {
                    instance = created;
                }
            })
            .catch((e: unknown) => {
                console.error(e);
                if (!cancelled) {
                    setError(e instanceof Error ? e.message : String(e));
                }
            });

        return () => {
            cancelled = true;
            mutationObserver.disconnect();
            resizeObserver.disconnect();
            instance?.remove();
        };
    }, [entry]);

    return (
        <div ref={containerRef} className={className}>
            {error && <p role="alert">{error}</p>}
            {size && <span className={styles.size} aria-hidden={true}>{size.width} × {size.height}</span>}
        </div>
    );
};

export default SketchCanvas;
