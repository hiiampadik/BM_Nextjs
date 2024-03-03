import React, {FunctionComponent, useContext} from 'react';
import Marquee from "react-fast-marquee";
import styles from './index.module.scss';
import Link from 'next/link';
import {CursorContext, CursorType} from '@/components/Cursor/Cursor';


export const MarqueeContact: FunctionComponent = () => {

    const {setCursorType } = useContext(CursorContext);

    return (
        <Marquee speed={30} className={styles.marqueeContactContainer} direction={'left'} >
            <div className={styles.marqueeContactInner}>
                <Link href="tel:+420 721 290 235" className={styles.marqueeContactBlock}
                      onMouseEnter={() => setCursorType(CursorType.EYES)}
                      onMouseLeave={() => setCursorType(CursorType.DEFAULT)}>
                    +420 721 290 235
                </Link>

                <Link href="mailto:brona.musil@gmail.com" className={styles.marqueeContactBlock}
                      onMouseEnter={() => setCursorType(CursorType.EYES)}
                      onMouseLeave={() => setCursorType(CursorType.DEFAULT)}>
                    brona.musil@gmail.com
                </Link>

                <Link href="https://www.instagram.com/hiiampadik/" className={styles.marqueeContactBlock}
                      onMouseEnter={() => setCursorType(CursorType.EYES)}
                      onMouseLeave={() => setCursorType(CursorType.DEFAULT)}>
                    Instagram
                </Link>

                <Link href="https://www.linkedin.com/in/bronislav-musil-2879b2150/" className={styles.marqueeContactBlock}
                      onMouseEnter={() => setCursorType(CursorType.EYES)}
                      onMouseLeave={() => setCursorType(CursorType.DEFAULT)}>
                    LinkedIn
                </Link>
            </div>
        </Marquee>
    );
};


export const MarqueeName: FunctionComponent = () => {

    return (
        <Marquee speed={30} direction={'right'}>
            <div className={styles.marqueeNameBlock} />
        </Marquee>
    );
};
