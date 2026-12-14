'use client'
import React, {FunctionComponent, useId} from 'react';
import Image from 'next/image';
import styles from './IconPicker.module.scss';

interface IconPickerProps {
    readonly label: string;
    readonly value: string;
    /** Value, tooltip and icon (absolute path into /public) of every option, in the order of the segments */
    readonly options: readonly (readonly [string, string, string])[];
    readonly onChange: (value: string) => void;
}

/** One segment per option with its icon only, the selected one inverted like in the ratio picker */
const IconPicker: FunctionComponent<IconPickerProps> = ({label, value, options, onChange}) => {
    const name = useId();
    return (
        <div className={styles.iconPicker}>
            <span>{label}</span>
            <div className={styles.options} role={'radiogroup'} aria-label={label}>
                {options.map(([option, optionLabel, icon]) => (
                    <label key={option} className={styles.option} title={optionLabel}>
                        <input type={'radio'}
                               name={name}
                               checked={value === option}
                               onChange={() => onChange(option)}
                               aria-label={optionLabel}
                        />
                        <span className={styles.content}>
                            <Image src={icon} alt={''} width={16} height={16}/>
                        </span>
                    </label>
                ))}
            </div>
        </div>
    );
};

export default IconPicker;
