'use client'
import useMousePosition from '../../components/CustomStyles/useMousePosition';
import Image from 'next/image'
import styles from './index.module.scss'

import React, {createContext, FunctionComponent, PropsWithChildren, useMemo, useState} from 'react';
import {useLocalStorage} from 'usehooks-ts';
import {useWorking} from '@/utils/useWorking';
import cs from '@/components/Languages/cs';
import en from '@/components/Languages/en';
import {useRouter} from 'next/router';

export enum CursorSVGurl {
    EYES = '/cursorEyes.svg',
    POINTER = '/cursorPointer.svg',
    GRAB = '/cursorGrab.svg',
    NEXT = '/cursorNext.svg',
    PREV = '/cursorPrev.svg',
}


export enum CursorSVG {
    EYES = 'EYES',
    POINTER = 'POINTER',
    GRAB = 'GRAB',
    NEXT = 'NEXT',
    PREV = 'PREV'
}

export enum CursorText {
    WORKINGHOURS = 'WORKINGHOURS',
    COPIED = 'COPIED',
    TEXT = 'TEXT',
}


export const CursorContext = createContext<{
    showCustomCursor: boolean,
    setShowCustomCursor: any,
    cursorSize: number,
    setCursorSize: any,
    cursorType: undefined | CursorSVG | CursorText,
    setCursorType: any,
}>({
    showCustomCursor: false,
    setShowCustomCursor: () => {},
    cursorSize: 50,
    setCursorSize: () => {},
    cursorType: undefined,
    setCursorType: () => {},
});

const CustomStylesContext: FunctionComponent<PropsWithChildren> = ({children}) => {
    const router = useRouter();
    const t = router.locale === "cs" ? cs : en;

    const {x, y} = useMousePosition()

    const [showCustomCursor, setShowCustomCursor] = useLocalStorage<boolean>('showCustomCursor', true)

    const [cursorSize, setCursorSize] = useLocalStorage<number>('cursorSize', 100)
    const [cursorType, setCursorType] = useState<CursorSVG | CursorText | undefined>(undefined)

    const value = {
        showCustomCursor,
        setShowCustomCursor,
        cursorSize,
        setCursorSize,
        cursorType,
        setCursorType
    };

    const {
        loading : loadingAbout,
        time,
        working,
        nextWorkingDay,
        dayOfWeek
    } = useWorking()

    const getText = () => {
        switch (cursorType){
            case CursorText.WORKINGHOURS:
                return working ? `${t.Working} ${t.WorkingUntil}` : `${t.NotWorking}`
            case CursorText.COPIED:
                return `${t.Copied}`
            default:
                return ''
        }
    }



    const getSrc = (e: CursorSVG | CursorText) => {
        switch (e){
            case CursorSVG.EYES:
                return '/cursorEyes.svg';
            case CursorSVG.POINTER:
                return '/cursorPointer.svg';
            case CursorSVG.GRAB:
                return '/cursorGrab.svg';
            case CursorSVG.NEXT:
                return '/cursorNext.svg';
            case CursorSVG.PREV:
                return '/cursorPrev.svg';
            default:
                return '';
        }
    }


    return (
        <CursorContext.Provider value={value} >

            {showCustomCursor && cursorType !== undefined && x && y &&
                <>
                    {Object.keys(CursorSVG).includes(cursorType) ?
                        <div className={styles.cursorContainer}
                             style={{transform: `translate(${x + 20}px, ${y - (cursorSize) / 2}px)`}}
                        >
                            <Image
                                src={getSrc(cursorType)}
                                alt={''}
                                width={cursorSize}
                                height={cursorSize}
                            />
                        </div>
                    :
                        <div className={styles.cursorTextWrapper}
                             style={{transform: `translate(${x + 20 + cursorSize * 1.5}px, ${y }px)`}}
                        >
                            <div className={styles.cursorTextContainer}
                                 style={{transform: `scale(${cursorSize / 100}) translate(-50%, -50%)`}}
                            >
                                <div className={styles.cursorText}>
                                    {getText()}
                                </div>
                            </div>
                        </div>
                    }
                </>
            }
            {children}
        </CursorContext.Provider>
    );
};

export default CustomStylesContext