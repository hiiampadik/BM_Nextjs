'use client'
import React, {FunctionComponent, useContext, useEffect, useState} from 'react';
import styles from './index.module.scss';
import {CursorContext, CursorSVG} from '../CustomStyles';

const Fun: FunctionComponent = () => {

    const {cursorSize,
        setCursorSize,
        setCursorType,
    } = useContext(CursorContext);

    const [steps] =  useState([100, 300, 500]);

    const [buttonText, setButtonText] = useState('')

    useEffect(() => {
        switch (cursorSize){
            case steps[0]:
                setButtonText('Go BIG!')
                break;
            case steps[1]:
                setButtonText("Go BIGGER!")
                break;
            case steps[2]:
                setButtonText("Go HOME")
                break;
        }
    }, [cursorSize, steps]);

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

    if (buttonText.length === 0){
        return
    }

    return (
        <button className={styles.cursorSize}
                onClick={handleCursorSize}
                onMouseEnter={() => setCursorType(CursorSVG.EXPLOSION)}
                onMouseLeave={() => setCursorType(undefined)}
        >
            {buttonText}
        </button>
    );
};

export default Fun;
