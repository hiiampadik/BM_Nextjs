import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';
import MarqueeStrip from '@/components/About/Marquee';
import Fun from '@/components/About/Fun';

interface AboutProps {
    readonly handleCursorSize: () => void;
    readonly cursorSize: number
}

const About: FunctionComponent<AboutProps> = ({handleCursorSize, cursorSize}) => {

    return (
        <div className={styles.aboutContainer}>
            About

            <div className={styles.aboutBottom}>
                <Fun handleCursorSize={handleCursorSize} cursorSize={cursorSize} />
                <MarqueeStrip />
            </div>
        </div>
    );
};

export default About;
