'use client'
import React, {FunctionComponent, useContext, useState} from 'react';
import styles from './index.module.scss';
import {CursorContext, CursorType} from '@/components/Cursor/Cursor';
import {classNames} from '@/utils/classNames';
import Link from 'next/link';



const Fun: FunctionComponent = () => {

    const {cursorSize, setCursorSize, setCursorType } = useContext(CursorContext);
    const handleCursorSize = () => {
        const newSize = (cursorSize + 1) % 3
        setCursorSize(newSize)
    }

    return (
        <div className={styles.funContainer}>
            <div className={styles.funHeader}>
                <div className={styles.funLogo} />
                <p>Fun Zone</p>
            </div>

            <div className={styles.funCursor}
                 onClick={handleCursorSize}
                 onMouseEnter={() => setCursorType(CursorType.EYES)}
                 onMouseLeave={() => setCursorType(CursorType.DEFAULT)}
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

            <div className={styles.noFunContainer}>
                <Link target={'_blank'}
                      href="https://www.wikihow.com/Accept-That-You-Have-No-Sense-of-Humor"
                      className={styles.noFunLink}
                      onMouseEnter={() => setCursorType(CursorType.EYES)}
                      onMouseLeave={() => setCursorType(CursorType.DEFAULT)}
                >
                    <div className={styles.noFunLogo} />
                    <p>{`I don't like fun`}</p>
                </Link>
            </div>

        </div>
    );
};

export default Fun;
