'use client'
import React, {FunctionComponent, useContext} from 'react';
import styles from './index.module.scss';
import {CursorContext, CursorSVG} from '../CustomStyles';

const Fun: FunctionComponent = () => {

    const {cursorSize,
        setCursorSize,
        setCursorType,
    } = useContext(CursorContext);

    const steps = [100, 300, 500]

    const handleCursorSize = () => {
        switch (cursorSize){
            case steps[0]:
                setCursorSize(steps[1])
                return
            case steps[1]:
                setCursorSize(steps[2])
                return
            case steps[2]:
                setCursorSize(steps[0])
                return
            default:
                setCursorSize(steps[0])
                return
        }
    }

    const getButtonText = () => {
        switch (cursorSize){
            case steps[0]:
                return 'Go BIG!'
            case steps[1]:
                return "Go BIGGER!"
            case steps[2]:
                return "Go HOME"
            default:
                return "Go HOME"
        }
    }

    return (
        <button className={styles.cursorSize}
                onClick={handleCursorSize}
                onMouseEnter={() => setCursorType(CursorSVG.EXPLOSION)}
                onMouseLeave={() => setCursorType(undefined)}
        >
            {getButtonText()}
        </button>
    );
};

export default Fun;
