'use client'
import React, {FunctionComponent, useEffect, useRef, useState} from 'react';
import {defaultParams, type PlaygroundEntry, type SketchContext} from '@/playground/types';
import {type MountedSketch, mountSketch} from '@/playground/mount';
import styles from './SketchCanvas.module.scss';

interface SketchCanvasProps {
    readonly entry: PlaygroundEntry;
    /** Values of `entry.controls`; defaults when left out */
    readonly params?: Readonly<Record<string, string>>;
    /** Filled by the sketch with the handlers of `entry.actions` */
    readonly actions?: SketchContext['actions'];
    /** Filled by the sketch with the handlers of its `upload` controls */
    readonly uploads?: SketchContext['uploads'];
    /** Space covered by the panel at the left edge, changed live by the page */
    readonly viewInset?: SketchContext['viewInset'];
    /** Called when the sketch shows or hides a control */
    readonly onControlVisible?: SketchContext['setControlVisible'];
    readonly className?: string;
}

const SketchCanvas: FunctionComponent<SketchCanvasProps> = ({entry, params, actions, uploads, viewInset, onControlVisible, className}) => {
    const containerRef = useRef<HTMLDivElement>(null);

    // The sketch keeps reading this one object (ctx.params), new values are copied into it
    // instead of restarting the sketch
    const liveParams = useRef<Record<string, string>>({...defaultParams(entry), ...params});
    useEffect(() => {
        Object.assign(liveParams.current, params);
    }, [params]);

    // Sketches may call it every frame, so only changes go through and a new callback doesn't restart the sketch
    const onControlVisibleRef = useRef(onControlVisible);
    onControlVisibleRef.current = onControlVisible;

    const [error, setError] = useState<string | null>(null);
    const [size, setSize] = useState<{width: number, height: number} | null>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return;
        }

        let instance: MountedSketch | undefined;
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

        const visibility: Record<string, boolean> = {};
        const setControlVisible = (key: string, visible: boolean) => {
            if (visibility[key] !== visible) {
                visibility[key] = visible;
                onControlVisibleRef.current?.(key, visible);
            }
        };

        mountSketch(entry, container, {friendlyErrors: process.env.NODE_ENV !== 'production', params: liveParams.current, actions, uploads, viewInset, setControlVisible})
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
    }, [entry, actions, uploads, viewInset]);

    return (
        <div ref={containerRef} className={className}>
            {error && <p role="alert">{error}</p>}
            {size && <span className={styles.size} aria-hidden={true}>{size.width} × {size.height}</span>}
        </div>
    );
};

export default SketchCanvas;
