'use client'
import React, {FunctionComponent} from 'react';
import styles from './Select.module.scss';

interface SelectProps {
    readonly label: string;
    readonly value: string;
    /** Option values with their visible labels, in the order of the list */
    readonly options: readonly (readonly [string, string])[];
    readonly onChange: (value: string) => void;
}

const Select: FunctionComponent<SelectProps> = ({label, value, options, onChange}) => (
    <label className={styles.select}>
        <span>{label}</span>
        <span className={styles.field}>
            <select value={value} onChange={(event) => onChange(event.target.value)} className={styles.input}>
                {options.map(([option, optionLabel]) => (
                    <option key={option} value={option}>{optionLabel}</option>
                ))}
            </select>
            <span className={styles.arrow} aria-hidden={true}>↓</span>
        </span>
    </label>
);

export default Select;
