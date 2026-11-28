'use client'
import React, {FunctionComponent, useEffect, useRef, useState} from 'react';
import type p5 from 'p5';
import type {PlaygroundEntry} from '@/playground/types';
import {mountSketch} from '@/playground/mount';

interface SketchCanvasProps {
    readonly entry: PlaygroundEntry;
    readonly className?: string;
}

const SketchCanvas: FunctionComponent<SketchCanvasProps> = ({entry, className}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return;
        }

        let instance: p5 | undefined;
        let cancelled = false;
        setError(null);

        mountSketch(entry, container, {friendlyErrors: process.env.NODE_ENV !== 'production'})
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
            instance?.remove();
        };
    }, [entry]);

    return (
        <div ref={containerRef} className={className}>
            {error && <p role="alert">{error}</p>}
        </div>
    );
};

export default SketchCanvas;
