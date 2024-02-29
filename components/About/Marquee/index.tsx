import React, {FunctionComponent} from 'react';
import Marquee from "react-fast-marquee";
import styles from './index.module.scss';
import Link from 'next/link';

const MarqueeContactInner: FunctionComponent = () => {
    return (
        <div className={styles.marqueeContactInner}>
            <Link href="tel:+420 721 290 235" className={styles.marqueeContactBlock}>
                +420 721 290 235
            </Link>

            <Link href="mailto:brona.musil@gmail.com" className={styles.marqueeContactBlock}>
                brona.musil@gmail.com
            </Link>

            <Link href="https://www.instagram.com/hiiampadik/" className={styles.marqueeContactBlock}>
                Instagram
            </Link>

            <Link href="https://www.linkedin.com/in/bronislav-musil-2879b2150/" className={styles.marqueeContactBlock}>
                LinkedIn
            </Link>
        </div>
    )
}

export const MarqueeContact: FunctionComponent = () => {

    return (
        <Marquee speed={30} className={styles.marqueeContactContainer} direction={'left'}>
            <MarqueeContactInner />
            <MarqueeContactInner />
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
