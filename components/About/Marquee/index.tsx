import React, {FunctionComponent} from 'react';
import Marquee from "react-fast-marquee";
import styles from './index.module.scss';


interface MarqueeStripProps {

}

const MarqueeStrip: FunctionComponent<MarqueeStripProps> = () => {

    return (
        <div className={styles.marqueeContainer}>
            <Marquee>
                <div>
                    brona.musil@gmail.com
                </div>
                <div>
                    Lorem Ipsum Dolor
                </div>
                <div>
                    Sit Amet
                </div>
            </Marquee>
        </div>
    );
};

export default MarqueeStrip;
