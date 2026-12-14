'use client'
import React, {FunctionComponent, ReactNode, useRef} from 'react';
import {classNames} from '@/utils/classNames';
import {type Position, useDrag} from './useDrag';
import styles from './FloatingWindow.module.scss';

interface FloatingWindowProps {
    readonly title: string;
    readonly closeLabel: string;
    /** Width in px */
    readonly width: number;
    /** Top left corner in the window */
    readonly position: Position;
    readonly onMove: (position: Position) => void;
    readonly onClose: () => void;
    readonly children: ReactNode;
}

/**
 * Floating window styled like the panel of the sketch, independent of it.
 * It's dragged by its header, which also has the button that closes it, and it stays in the browser window.
 */
const FloatingWindow: FunctionComponent<FloatingWindowProps> = ({title, closeLabel, width, position, onMove, onClose, children}) => {
    const windowRef = useRef<HTMLDivElement>(null);
    const {dragging, handlers} = useDrag(() => position, ({x, y}) => {
        const element = windowRef.current;
        const maxX = Math.max(0, window.innerWidth - (element?.offsetWidth ?? 0));
        const maxY = Math.max(0, window.innerHeight - (element?.offsetHeight ?? 0));
        return {x: Math.min(maxX, Math.max(0, x)), y: Math.min(maxY, Math.max(0, y))};
    }, onMove);

    return (
        <div ref={windowRef} className={styles.window} style={{left: position.x, top: position.y, width}} role={'dialog'} aria-label={title}>
            <header className={classNames([styles.header, dragging && styles.dragging])} {...handlers}>
                <span className={styles.title}>{title}</span>
                <button className={styles.close} onClick={onClose} aria-label={closeLabel} title={closeLabel}>
                    <span className={styles.cross}/>
                </button>
            </header>
            {children}
        </div>
    );
};

export default FloatingWindow;
