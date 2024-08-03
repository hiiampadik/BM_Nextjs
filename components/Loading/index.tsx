'use client'
import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';

const Loading: FunctionComponent = () => {

    return (
       <div className={styles.loadingWrapper}>
            <div className={styles.loadingContainer} />
       </div>
    );
};

export default Loading;
