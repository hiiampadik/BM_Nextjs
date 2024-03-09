import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';
import {classNames} from '@/utils/classNames';

interface TagProps {
    readonly value: string;
    readonly count?: number;
}

const Tag: FunctionComponent<TagProps> = ({value, count}) => {

    return (
        <div className={classNames([styles.category, count !== undefined && styles.categoryWithCount])}>
            {count &&
                <div className={styles.categoryCount}>
                    <p>{count}</p>
                </div>
            }
            <p>
                {value}
            </p>
        </div>
    );
};

export default Tag;


