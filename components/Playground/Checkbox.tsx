'use client'
import React, {FunctionComponent} from 'react';
import {classNames} from '@/utils/classNames';
import styles from './Checkbox.module.scss';

interface CheckboxProps {
    readonly label: string;
    readonly checked: boolean;
    readonly onChange: (checked: boolean) => void;
    readonly className?: string;
}

const Checkbox: FunctionComponent<CheckboxProps> = ({label, checked, onChange, className}) => (
    <label className={classNames([styles.checkbox, className])}>
        <span>{label}</span>
        <input type={'checkbox'}
               checked={checked}
               onChange={(event) => onChange(event.target.checked)}
               className={styles.input}
        />
    </label>
);

export default Checkbox;
