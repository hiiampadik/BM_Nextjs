'use client'
import React, {FunctionComponent} from 'react';
import {HexColorInput, HexColorPicker} from 'react-colorful';
import styles from './ColorPicker.module.scss';

interface ColorPickerProps {
    readonly label: string;
    /** Hex color like `#ffffff` */
    readonly value: string;
    readonly onChange: (value: string) => void;
}

const ColorPicker: FunctionComponent<ColorPickerProps> = ({label, value, onChange}) => (
    <div className={styles.colorPicker}>
        <label className={styles.header}>
            <span>{label}</span>
            <span className={styles.value}>
                <HexColorInput color={value} onChange={onChange} prefixed={true} className={styles.hex}/>
                <span className={styles.swatch} style={{backgroundColor: value}} aria-hidden={true}/>
            </span>
        </label>
        <HexColorPicker color={value} onChange={onChange} className={styles.picker}/>
    </div>
);

export default ColorPicker;
