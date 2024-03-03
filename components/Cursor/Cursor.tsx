'use client'
import useMousePosition from '@/components/Cursor/useMousePosition';
import Image from 'next/image'
import styles from './index.module.scss'
import cursorDefault from '../../public/cursor.svg'
import cursorEyes from '../../public/cursor2.svg'
import React, {createContext, FunctionComponent, PropsWithChildren, useMemo, useState} from 'react';
import {useLocalStorage} from 'usehooks-ts';

export enum CursorType {
    DEFAULT = 'DEFAULT',
    EYES = 'EYES',
}

export const CursorContext = createContext<{
    cursorSize: number,
    cursorType: CursorType,
    setCursorSize: any,
    setCursorType: any,
}>({
    cursorSize: 50,
    cursorType: CursorType.DEFAULT,
    setCursorSize: () => {},
    setCursorType: () => {},
});

const Cursor: FunctionComponent<PropsWithChildren> = ({children}) => {
    const {x, y} = useMousePosition()

    const [cursorSize, setCursorSize] = useLocalStorage<0 | 1 | 2>('cursorSize', 0)
    const [cursorType, setCursorType] = useState<CursorType>(CursorType.DEFAULT)

    const value = {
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
                            src={cursorType === CursorType.DEFAULT ? cursorDefault : cursorEyes}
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

export default Cursor