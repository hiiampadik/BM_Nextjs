import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';

interface FilterProps {
    readonly projects: any[];
    readonly handleFilter: (key: string) => void
}

const Filter: FunctionComponent<FilterProps> = ({projects, handleFilter}) => {

    return (
        <div className={styles.filterContainer}>
            Filter
        </div>
    );
};

export default Filter;
