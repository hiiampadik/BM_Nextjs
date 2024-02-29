import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';
import MarqueeStrip from '@/components/About/Marquee';
import Fun from '@/components/About/Fun';
import {CursorType} from '@/components/Cursor/Cursor';
import Link from 'next/link';

interface AboutProps {
    readonly handleCursorSize: () => void;
    readonly handleCursorType: (value: CursorType) => void;
    readonly cursorSize: number
}

const About: FunctionComponent<AboutProps> = ({handleCursorSize, handleCursorType, cursorSize}) => {

    return (
        <div className={styles.aboutContainer}>
            <Link href="/" className={styles.aboutTitle}>
                <div className={styles.aboutLogo} />
                Bronislav Musil
            </Link>

            {/*<MarqueeStrip />*/}

            <Fun handleCursorSize={handleCursorSize} handleCursorType={handleCursorType} cursorSize={cursorSize} />
        </div>
    );
};

export default About;
