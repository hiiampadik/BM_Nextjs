'use client'
import React, {FunctionComponent, useEffect, useState} from 'react';
import styles from './index.module.scss';

const Loading: FunctionComponent = () => {

    const [time, setTime] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => setTime(v => v+1), 300);
        return () => {
            clearInterval(interval);
        };
    }, []);

    const getDots = () => {
        if (time % 3 === 0){
            return '.'
        } else if (time % 3 === 1){
            return '..'
        } else {
            return '...'
        }
    }

    return (
       <div className={styles.loadingWrapper}>
           {/*<div className={styles.line}/>*/}

            <div className={styles.loadingContaiener}>


                Loading{getDots()}
            </div>
       </div>
    );
};

export default Loading;
