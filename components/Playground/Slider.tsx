'use client'
import React, {CSSProperties, FunctionComponent} from 'react';
import styles from './Slider.module.scss';

interface SliderProps {
    readonly label: string;
    readonly value: number;
    readonly min: number;
    readonly max: number;
    /** The thumb snaps to every step between min and max */
    readonly step: number;
    readonly onChange: (value: number) => void;
}

const Slider: FunctionComponent<SliderProps> = ({label, value, min, max, step, onChange}) => (
    <label className={styles.slider}>
        <span className={styles.header}>
            <span>{label}</span>
            <span>{value}</span>
        </span>
        <input type={'range'}
               min={min}
               max={max}
               step={step}
               value={value}
               onChange={(event) => onChange(Number(event.target.value))}
               className={styles.input}
               style={{'--steps': (max - min) / step} as CSSProperties}
        />
    </label>
);

export default Slider;
