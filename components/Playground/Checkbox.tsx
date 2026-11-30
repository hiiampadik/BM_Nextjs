'use client'
import React, {FunctionComponent} from 'react';
import styles from './Checkbox.module.scss';

interface CheckboxProps {
    readonly label: string;
    readonly checked: boolean;
    readonly onChange: (checked: boolean) => void;
}

const Checkbox: FunctionComponent<CheckboxProps> = ({label, checked, onChange}) => (
    <label className={styles.checkbox}>
        <input type={'checkbox'}
               checked={checked}
               onChange={(event) => onChange(event.target.checked)}
               className={styles.input}
        />
        <span>{label}</span>
    </label>
);

export default Checkbox;
