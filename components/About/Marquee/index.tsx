import React, {FunctionComponent, useContext} from 'react';
import Marquee from "react-fast-marquee";
import styles from './index.module.scss';
import Link from 'next/link';
import {CursorContext, CursorSVG, CursorText} from '@/components/CustomStyles';


export const MarqueeContact: FunctionComponent = () => {

    const {setCursorType } = useContext(CursorContext);

    return (
        <Marquee speed={30} className={styles.marqueeContactContainer} direction={'left'} >
            <div className={styles.marqueeContactInner}>
                <Link href="tel:+420 721 290 235" className={styles.marqueeContactBlock}
                      onMouseEnter={() => setCursorType(CursorText.WORKINGHOURS)}
                      onMouseLeave={() => setCursorType(undefined)}>
                    +420 721 290 235
                </Link>

                <Link href="mailto:brona.musil@gmail.com" className={styles.marqueeContactBlock}
                      onMouseEnter={() => setCursorType(CursorText.TEXT)}
                      onMouseLeave={() => setCursorType(undefined)}>
                    brona.musil@gmail.com
                </Link>

                <Link href="https://www.instagram.com/hiiampadik/" className={styles.marqueeContactBlock}
                      onMouseEnter={() => setCursorType(CursorSVG.POINTER)}
                      onMouseLeave={() => setCursorType(undefined)}>
                    Instagram
                </Link>

                <Link href="https://www.linkedin.com/in/bronislav-musil-2879b2150/" className={styles.marqueeContactBlock}
                      onMouseEnter={() => setCursorType(CursorSVG.POINTER)}
                      onMouseLeave={() => setCursorType(undefined)}>
                    LinkedIn
                </Link>
            </div>
        </Marquee>
    );
};


export const MarqueeName: FunctionComponent = () => {

    return (
        <div className={styles.marqueeNameContainer}>
            {/*<div className={styles.marqueeNameFront} />*/}
            <Marquee speed={30} direction={'right'} className={styles.marqueeName}>
                <div className={styles.marqueeNameBlock} />
            </Marquee>
            {/*<div className={styles.marqueeNameBack} />*/}
        </div>
    );
};
