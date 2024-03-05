'use client'
import React, {FunctionComponent, useContext, useState} from 'react';
import styles from './index.module.scss';
import Link from 'next/link';
import {CursorContext, CursorType} from '@/components/CustomStyles';
import Slider from 'rc-slider';
import 'rc-slider/assets/index.css';


const Fun: FunctionComponent = () => {

    const {cursorSize,
        setCursorSize,
        setCursorType,
        showCustomCursor,
        setShowCustomCursor,
    } = useContext(CursorContext);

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

            <div className={styles.funHeader}>
                <p>Cursor</p>
                <label className={styles.toggleContainer}
                       onMouseEnter={() => setCursorType(CursorType.EYES)}
                       onMouseLeave={() => setCursorType(undefined)}
                >
                    <input
                        type="checkbox"
                        checked={showCustomCursor}
                        onChange={(event) => setShowCustomCursor(event.currentTarget.checked)} />
                    <span />
                </label>
            </div>

            {showCustomCursor &&
                <button className={styles.funCursor}
                     onClick={handleCursorSize}
                     onMouseEnter={() => setCursorType(CursorType.EYES)}
                     onMouseLeave={() => setCursorType(undefined)}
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
                </button>
            }


            <div className={styles.sliderContainer} onMouseEnter={() => setCursorType(CursorType.GRAB)}
                 onMouseLeave={() => setCursorType(undefined)} >
                <Slider className={styles.slider} vertical={true}/>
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
