'use client'
import useMousePosition from '@/components/CustomStyles/useMousePosition';
import Image from 'next/image'
import styles from './index.module.scss'
import cursorEyes from '../../public/cursorEyes.svg'
import cursorPointer from '../../public/cursorPointer.svg'
import cursorGrab from '../../public/cursorGrab.svg'
import React, {createContext, FunctionComponent, PropsWithChildren, useMemo, useState} from 'react';
import {useLocalStorage} from 'usehooks-ts';

export enum CursorType {
    EYES = cursorEyes,
    POINTER = cursorPointer,
    GRAB = cursorGrab,
}

export const CursorContext = createContext<{
    showCustomCursor: boolean,
    setShowCustomCursor: any,
    cursorSize: number,
    setCursorSize: any,
    cursorType: CursorType,
    setCursorType: any,
}>({
    showCustomCursor: false,
    setShowCustomCursor: () => {},
    cursorSize: 50,
    setCursorSize: () => {},
    cursorType: CursorType.DEFAULT,
    setCursorType: () => {},
});

const CustomStylesContext: FunctionComponent<PropsWithChildren> = ({children}) => {
    const {x, y} = useMousePosition()

    const [showCustomCursor, setShowCustomCursor] = useLocalStorage<boolean>('showCustomCursor', false)

    const [cursorSize, setCursorSize] = useLocalStorage<0 | 1 | 2>('cursorSize', 0)
    const [cursorType, setCursorType] = useState<CursorType | undefined>(undefined)

    const value = {
        showCustomCursor,
        setShowCustomCursor,
        cursorSize,
        setCursorSize,
        cursorType,
        setCursorType
    };

    return (
        <CursorContext.Provider value={value} >
            {showCustomCursor && cursorType !== undefined &&
                <div className={styles.cursorContainer}
                     style={{transform: `translate(${x - (100 + cursorSize * 400) / 2}px, ${y - (100 + cursorSize * 400) / 2}px)`}}
                >
                    <Image
                        src={cursorType}
                        alt={'cursor image'}
                        width={100 + cursorSize * 400}
                        height={100 + cursorSize * 400}
                    />
                </div>
            }
            {children}
        </CursorContext.Provider>
    );
};

export default CustomStylesContext