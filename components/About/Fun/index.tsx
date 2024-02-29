'use client'
import React, {FunctionComponent, useState} from 'react';
import styles from './index.module.scss';
import {CursorType} from '@/components/Cursor/Cursor';
import {classNames} from '@/utils/classNames';


interface FunProps {
    readonly handleCursorSize: () => void;
    readonly handleCursorType: (value: CursorType) => void;
    readonly cursorSize: number
}

const Fun: FunctionComponent<FunProps> = ({handleCursorSize, handleCursorType, cursorSize}) => {

    return (
        <div className={styles.funContainer}>
            <div className={styles.funHeader}>
                <div className={styles.funLogo} />
                <p>Fun Zone</p>
            </div>

            <div className={styles.funCursor}
                 onClick={handleCursorSize}
                 onMouseEnter={() => handleCursorType(CursorType.EYES)}
                 onMouseLeave={() => handleCursorType(CursorType.DEFAULT)}
            >
                {cursorSize === 0 &&
                    "Go BIG!"
                }

                {cursorSize === 1 &&
                    "Go BIGGER!"
                }

                {cursorSize === 2 &&
                    "Go HOME"
                }
            </div>

        </div>
    );
};

export default Fun;
