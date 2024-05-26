'use client'
import React, {FunctionComponent, useContext} from 'react';
import styles from './index.module.scss';
import {CursorContext, CursorSVG} from '../CustomStyles';

const Fun: FunctionComponent = () => {

    const {cursorSize,
        setCursorSize,
        setCursorType,
        showCustomCursor,
        setShowCustomCursor,
    } = useContext(CursorContext);

    const handleCursorSize = () => {
        const newSize = (cursorSize + 400) % 1200
        setCursorSize(newSize)
    }

    return (
        <button className={styles.cursorSize}
                onClick={handleCursorSize}
                onMouseEnter={() => setCursorType(CursorSVG.EYES)}
                onMouseLeave={() => setCursorType(undefined)}
        >
            {cursorSize === 100 &&
                "Go BIG!"
            }

            {cursorSize === 500 &&
                "Go BIGGER!"
            }

            {cursorSize === 900 &&
                "Go HOME"
            }
        </button>
    );
};

export default Fun;
