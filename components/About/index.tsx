import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';
import {MarqueeContact, MarqueeName} from '@/components/About/Marquee';
import Fun from '@/components/About/Fun';
import {CursorType} from '@/components/Cursor/Cursor';
import Link from 'next/link';
import {useFetchAbout} from '@/utils/useSanityData';
import {useRouter} from 'next/router';
import BlockContent from '@/utils/sanity/BlockContent';

interface AboutProps {
    readonly handleCursorSize: () => void;
    readonly handleCursorType: (value: CursorType) => void;
    readonly cursorSize: number
}

const About: FunctionComponent<AboutProps> = ({handleCursorSize, handleCursorType, cursorSize}) => {
    const router = useRouter();
    const {data: aboutData} = useFetchAbout();

    return (
        <div className={styles.aboutContainer}>
            <Link href="/" className={styles.name}>
                <div className={styles.nameLogo} />
                Bronislav Musil
            </Link>

            <div className={styles.aboutFocus}>
                <BlockContent blocks={aboutData?.focus} />
            </div>

            <MarqueeName />
            <MarqueeContact />

            <div className={styles.aboutStudies}>
                <BlockContent blocks={aboutData?.studies} />
            </div>

            <Fun handleCursorSize={handleCursorSize} handleCursorType={handleCursorType} cursorSize={cursorSize} />
        </div>
    );
};

export default About;
