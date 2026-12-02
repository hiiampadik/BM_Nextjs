'use client'
import React, {FunctionComponent, useRef} from 'react';
import {HexColorInput, HexColorPicker} from 'react-colorful';
import {classNames} from '@/utils/classNames';
import {type Position, useDrag} from './useDrag';
import styles from './ColorPopover.module.scss';

/** Width in px, the page uses it to place the popover inside the window */
export const POPOVER_WIDTH = 260;

interface ColorPopoverProps {
    readonly title: string;
    readonly closeLabel: string;
    /** Hex color like `#ffffff` */
    readonly value: string;
    readonly onChange: (value: string) => void;
    readonly onClose: () => void;
    /** Top left corner in the window */
    readonly position: Position;
    readonly onMove: (position: Position) => void;
}

/**
 * Floating window with the color picker, styled like the panel of the sketch.
 * It's dragged by its header, which also has the button that closes it.
 */
const ColorPopover: FunctionComponent<ColorPopoverProps> = ({title, closeLabel, value, onChange, onClose, position, onMove}) => {
    const popoverRef = useRef<HTMLDivElement>(null);
    // The whole popover stays in the window
    const {dragging, handlers} = useDrag(() => position, ({x, y}) => {
        const popover = popoverRef.current;
        const maxX = Math.max(0, window.innerWidth - (popover?.offsetWidth ?? 0));
        const maxY = Math.max(0, window.innerHeight - (popover?.offsetHeight ?? 0));
        return {x: Math.min(maxX, Math.max(0, x)), y: Math.min(maxY, Math.max(0, y))};
    }, onMove);

    return (
        <div ref={popoverRef} className={styles.popover} style={{left: position.x, top: position.y, width: POPOVER_WIDTH}} role={'dialog'} aria-label={title}>
            <header className={classNames([styles.header, dragging && styles.dragging])} {...handlers}>
                <span className={styles.title}>{title}</span>
                <button className={styles.close} onClick={onClose} aria-label={closeLabel} title={closeLabel}>
                    <span className={styles.cross}/>
                </button>
            </header>
            <div className={styles.body}>
                <HexColorPicker color={value} onChange={onChange} className={styles.picker}/>
                <HexColorInput color={value} onChange={onChange} prefixed={true} className={styles.hex}/>
            </div>
        </div>
    );
};

export default ColorPopover;
