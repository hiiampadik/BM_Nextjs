'use client'
import useMousePosition from '../../components/CustomStyles/useMousePosition';
import Image from 'next/image'
import styles from './index.module.scss'
import figureStyles from '../../utils/sanity/Figure.module.scss'
import React, {createContext, FunctionComponent, PropsWithChildren, useEffect, useMemo, useState} from 'react';
import {useLocalStorage} from 'usehooks-ts';
import {useWorking} from '@/utils/useWorking';
import cs from '@/components/Languages/cs';
import en from '@/components/Languages/en';
import {useRouter} from 'next/router';
import {classNames} from '@/utils/classNames';


export enum CursorSVG {
    EYES = 'EYES',
    NEXT = 'NEXT',
    PREV = 'PREV',
    FILTER = 'FILTER',
    LINK = 'LINK',
    EXPLOSION = 'EXPLOSION',
}

const getSrc = (e: CursorSVG | CursorText) => {
    switch (e){
        case CursorSVG.EYES:
            return '/cursorEyes.svg';
        case CursorSVG.NEXT:
            return '/cursorNext.svg';
        case CursorSVG.PREV:
            return '/cursorPrev.svg';
        case CursorSVG.FILTER:
            return '/cursorFilter.svg';
        case CursorSVG.LINK:
            return '/cursorLink.svg';
        case CursorSVG.EXPLOSION:
            return '/cursorExplosion.svg';
        default:
            return '';
    }
}

export enum CursorText {
    WORKINGHOURS = 'WORKINGHOURS',
    CLICK = 'CLICK',
    COPIED = 'COPIED',
    COPY = 'COPY',
    VISIT = 'VISIT',
}

const getText = (t: any, cursorType: CursorSVG | CursorText, working?: boolean) => {
    switch (cursorType){
        case CursorText.WORKINGHOURS:
            return working ? `${t.Working} ${t.WorkingUntil}` : `${t.NotWorking}`
        case CursorText.COPIED:
            return `${t.Copied}`
        case CursorText.CLICK:
            return `${t.Click}`
        case CursorText.COPY:
            return `${t.Copy}`
        case CursorText.VISIT:
            return `${t.Visit}`
        default:
            return ''
    }
}

export const CursorContext = createContext<{
    showCustomCursor: boolean,
    setShowCustomCursor: any,
    cursorSize: number | undefined,
    setCursorSize: any,
    cursorType: undefined | CursorSVG | CursorText,
    setCursorType: any,
}>({
    showCustomCursor: false,
    setShowCustomCursor: () => {},
    cursorSize: undefined,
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

    const [loaded, setLoaded] = useState(false)
    const [prevCursor, setPrevCursor] = useState<CursorSVG | CursorText | undefined>(undefined)
    useEffect(() => {
        if (cursorType !== prevCursor){
            setLoaded(false)
        }
        setPrevCursor(cursorType)
    }, [cursorType])

    return (
        <CursorContext.Provider value={value} >

            {showCustomCursor && cursorType !== undefined && x && y &&
                <>
                    {Object.keys(CursorSVG).includes(cursorType) ?
                        <div className={styles.cursorContainer}
                             style={{transform: `translate(${x + 20}px, ${y - (cursorSize) / 2}px)`}}
                        >
                            <Image
                                onLoad={() => setLoaded(true)}
                                className={classNames([figureStyles.cursor, loaded ? figureStyles.loaded : figureStyles.loading])}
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
                                    {getText(t, cursorType, working)}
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