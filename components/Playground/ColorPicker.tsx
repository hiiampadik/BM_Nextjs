'use client'
import React, {FunctionComponent} from 'react';
import styles from './ColorPicker.module.scss';

interface ColorPickerProps {
    readonly label: string;
    /** Hex color like `#ffffff` */
    readonly value: string;
    /** Whether its popover (ColorPopover) is open */
    readonly open: boolean;
    /** Opens the popover where the color is picked, or closes it when open */
    readonly onToggle: () => void;
}

/** Row of the panel with the hex code and a square of the color, a click on them opens or closes the popover */
const ColorPicker: FunctionComponent<ColorPickerProps> = ({label, value, open, onToggle}) => (
    <div className={styles.colorPicker}>
        <span>{label}</span>
        <button className={styles.value} onClick={onToggle} aria-haspopup={'dialog'} aria-expanded={open} aria-label={`${label} ${value}`}>
            <span className={styles.hex}>{value}</span>
            <span className={styles.swatch} style={{backgroundColor: value}}/>
        </button>
    </div>
);

export default ColorPicker;
