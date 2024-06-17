import React, {FunctionComponent, useContext} from 'react';
import Marquee from "react-fast-marquee";
import styles from './index.module.scss';
import Link from '@/components/Link';
import {CursorContext, CursorSVG, CursorText} from '../../CustomStyles';


export const MarqueeContact: FunctionComponent = () => {

    return (
        <div className={styles.marqueeContactContainer}>
            <Marquee speed={15} direction={'left'} pauseOnHover={true}>
                <MarqueeContactInner />
                <MarqueeContactInner />
            </Marquee>
        </div>
    );
};

export const MarqueeContactInner: FunctionComponent = () => {

    const {setCursorType } = useContext(CursorContext);

    const copyToClipboard = async (value: string) => {
        if (navigator.clipboard.writeText) {
            try {
                await navigator.clipboard.writeText(value);
                return;
            } catch (error) {
                // probably no permissions, fall back to code below
            }
        }
    };

    return (
            <div className={styles.marqueeContactInner}>
                <div className={styles.fillFirst} />
                <div className={styles.marqueeContactBlock}
                      onMouseEnter={() => setCursorType(CursorText.WORKINGHOURS)}
                      onMouseLeave={() => setCursorType(undefined)}
                     onClick={() => {
                         copyToClipboard('+420 721 290 235')
                         setCursorType(CursorText.COPIED)
                     }}
                >
                    +420 721 290 235
                </div>

                <div className={styles.marqueeContactBlock}
                     onMouseEnter={() => setCursorType(CursorText.COPY)}
                      onMouseLeave={() => setCursorType(undefined)}
                     onClick={() => {
                         copyToClipboard('brona.musil@gmail.com')
                         setCursorType(CursorText.COPIED)
                     }}

                >
                    brona.musil@gmail.com
                </div>

                <Link href="https://www.instagram.com/hiiampadik/"
                      className={styles.marqueeContactBlock}>
                    Instagram
                </Link>

                <Link href="https://www.linkedin.com/in/bronislav-musil-2879b2150/"
                      className={styles.marqueeContactBlock}>
                    LinkedIn
                </Link>
                {/*<div className={styles.fillLast} />*/}
            </div>
    );
};

