'use client'
import React, {FunctionComponent, PointerEvent} from 'react';
import styles from './Pad.module.scss';

interface PadProps {
    readonly label: string;
    /** `<x>,<y>`, both from -1 to 1, x grows to the right and y down */
    readonly value: string;
    readonly onChange: (value: string) => void;
}

// Like the slider thumb, the center of the dot stays this far from the border (half of the 18px dot + 2px),
// so the dot never touches it
const DOT_INSET = 11;

const parse = (value: string): { x: number, y: number } => {
    const [x, y] = value.split(',').map(Number);
    return {x: x || 0, y: y || 0};
};

const Pad: FunctionComponent<PadProps> = ({label, value, onChange}) => {
    const {x, y} = parse(value);

    // The dot follows the pointer from the press on, the capture keeps the drag going outside the box
    const move = (event: PointerEvent<HTMLDivElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const toValue = (offset: number, size: number) => {
            const value = Math.max(-1, Math.min(1, (offset - DOT_INSET) / (size - 2 * DOT_INSET) * 2 - 1));
            return Math.round(value * 100) / 100;
        };
        onChange(`${toValue(event.clientX - rect.left, rect.width)},${toValue(event.clientY - rect.top, rect.height)}`);
    };

    return (
        <div className={styles.pad}>
            <span className={styles.header}>
                <span>{label}</span>
                <span>{x.toFixed(2)}, {y.toFixed(2)}</span>
            </span>
            <div className={styles.box}
                 onPointerDown={(event) => {
                     event.currentTarget.setPointerCapture(event.pointerId);
                     move(event);
                 }}
                 onPointerMove={(event) => {
                     if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                         move(event);
                     }
                 }}
                 onDoubleClick={() => onChange('0,0')}
            >
                <span className={styles.axisX}/>
                <span className={styles.axisY}/>
                <span className={styles.labelX}>X</span>
                <span className={styles.labelY}>Y</span>
                <span className={styles.dot} style={{left: `calc(${DOT_INSET}px + (100% - ${2 * DOT_INSET}px) * ${(x + 1) / 2})`, top: `calc(${DOT_INSET}px + (100% - ${2 * DOT_INSET}px) * ${(y + 1) / 2})`}}/>
            </div>
        </div>
    );
};

export default Pad;
