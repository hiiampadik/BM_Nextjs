'use client'
import React, {FunctionComponent} from 'react';
import {formatBrush, parseBrush, type BrushShape} from '@/playground/lib/brush';
import Slider from './Slider';
import styles from './BrushPicker.module.scss';

interface BrushPickerProps {
    readonly label: string;
    readonly labels: Readonly<Record<'size' | BrushShape, string>>;
    /** Brush value like `round-3` */
    readonly value: string;
    readonly minSize: number;
    readonly maxSize: number;
    readonly onChange: (value: string) => void;
}

const SHAPES: readonly BrushShape[] = ['round', 'square'];

const BrushPicker: FunctionComponent<BrushPickerProps> = ({label, labels, value, minSize, maxSize, onChange}) => {
    const brush = parseBrush(value);

    return (
        <div className={styles.brushPicker}>
            <Slider label={labels.size}
                    value={brush.size}
                    min={minSize}
                    max={maxSize}
                    step={1}
                    onChange={(size) => onChange(formatBrush({...brush, size}))}
            />
            <div className={styles.shapes} role={'radiogroup'} aria-label={label}>
                {SHAPES.map((shape) => (
                    <label key={shape} className={styles.shape}>
                        <input type={'radio'}
                               name={'brush-shape'}
                               checked={brush.shape === shape}
                               onChange={() => onChange(formatBrush({...brush, shape}))}
                        />
                        <span className={styles.text}>{labels[shape]}</span>
                    </label>
                ))}
            </div>
        </div>
    );
};

export default BrushPicker;
