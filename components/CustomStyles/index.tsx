'use client'
import useMousePosition from '@/components/CustomStyles/useMousePosition';
import Image from 'next/image'
import styles from './index.module.scss'
import cursorDefault from '../../public/cursor.svg'
import cursorEyes from '../../public/cursor2.svg'
import cursorPointer from '../../public/cursor3.svg'
import React, {createContext, FunctionComponent, PropsWithChildren, useMemo, useState} from 'react';
import {useLocalStorage} from 'usehooks-ts';

export enum CursorType {
    DEFAULT = 'DEFAULT',
    EYES = 'EYES',
    POINTER = 'POINTER',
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
    const [cursorType, setCursorType] = useState<CursorType>(CursorType.DEFAULT)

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
            <div className={styles.cursorContainer}
                 style={{transform: `translate(${x}px, ${y}px)`}}
            >
                {(x !== null && y !== null)&&
                    <Image
                        src={cursorType === CursorType.DEFAULT ? cursorDefault : cursorPointer}
                        alt={'cursor image'}
                        width={50 + cursorSize * 400}
                        height={50 + cursorSize * 400}
                    />
                }
            </div>
            {children}
        </CursorContext.Provider>
    );
};

export default CustomStylesContext