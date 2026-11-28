import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';
import {classNames} from '@/utils/classNames';
import Link from 'next/link';
import {useLocalizeHref} from '@/utils/locale';

interface TagProps {
    readonly value: string;
    readonly count?: number;
    readonly close?: boolean;
    readonly href: any
    readonly handleClick?: () => void
}

const Tag: FunctionComponent<TagProps> = ({value, count, close, handleClick, href}) => {
    const localizeHref = useLocalizeHref();

    return (
            <Link href={localizeHref(href)}
                  className={classNames([
                      styles.category,
                      count !== undefined && styles.categoryWithCount,
                      close && styles.categoryClose
                  ])}
                  onClick={handleClick}
            >
                {count &&
                    <div className={styles.count}>
                        <p>{count}</p>
                    </div>
                }
                {close &&
                    <div className={styles.close}>
                        <p>X</p>
                    </div>
                }
                <div>
                    {value}
                </div>
            </Link>
    );
};

export default Tag;


