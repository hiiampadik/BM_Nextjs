'use client'
import React, {CSSProperties, FunctionComponent, useEffect, useState} from 'react';
import {classNames} from '@/utils/classNames';
import styles from './Slider.module.scss';

interface SliderProps {
    readonly label: string;
    readonly value: number;
    readonly min: number;
    readonly max: number;
    /** The thumb snaps to every step between min and max */
    readonly step: number;
    /** A tick for every step in the track */
    readonly ticks?: boolean;
    readonly onChange: (value: number) => void;
}

const Slider: FunctionComponent<SliderProps> = ({label, value, min, max, step, ticks = true, onChange}) => {
    // While held the thumb grows over the track. A state rather than :active, which iOS Safari doesn't keep on a range input.
    const [held, setHeld] = useState(false);
    useEffect(() => {
        if (!held) {
            return;
        }
        // The pointer can be released outside the input
        const release = () => setHeld(false);
        window.addEventListener('pointerup', release);
        window.addEventListener('pointercancel', release);
        return () => {
            window.removeEventListener('pointerup', release);
            window.removeEventListener('pointercancel', release);
        };
    }, [held]);

    return (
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
                   onPointerDown={() => setHeld(true)}
                   className={classNames([styles.input, held && styles.held, !ticks && styles.noTicks])}
                   style={{'--steps': (max - min) / step} as CSSProperties}
            />
        </label>
    );
};

export default Slider;
