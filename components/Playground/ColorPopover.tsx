'use client'
import React, {FunctionComponent} from 'react';
import {HexColorInput, HexColorPicker} from 'react-colorful';
import type {Position} from './useDrag';
import FloatingWindow from './FloatingWindow';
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

/** Floating window with the color picker */
const ColorPopover: FunctionComponent<ColorPopoverProps> = ({title, closeLabel, value, onChange, onClose, position, onMove}) => (
    <FloatingWindow title={title} closeLabel={closeLabel} width={POPOVER_WIDTH} position={position} onMove={onMove} onClose={onClose}>
        <div className={styles.body}>
            <HexColorPicker color={value} onChange={onChange} className={styles.picker}/>
            <HexColorInput color={value} onChange={onChange} prefixed={true} className={styles.hex}/>
        </div>
    </FloatingWindow>
);

export default ColorPopover;
