import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';
import MarqueeStrip from '@/components/About/Marquee';
import Fun from '@/components/About/Fun';
import {CursorType} from '@/components/Cursor/Cursor';

interface AboutProps {
    readonly handleCursorSize: () => void;
    readonly handleCursorType: (value: CursorType) => void;
    readonly cursorSize: number
}

const About: FunctionComponent<AboutProps> = ({handleCursorSize, handleCursorType, cursorSize}) => {

    return (
        <div className={styles.aboutContainer}>
            About

            <div className={styles.aboutBottom}>
                <Fun handleCursorSize={handleCursorSize} handleCursorType={handleCursorType} cursorSize={cursorSize} />
                <MarqueeStrip />
            </div>
        </div>
    );
};

export default About;
