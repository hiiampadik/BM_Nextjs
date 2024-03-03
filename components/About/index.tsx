import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';
import {MarqueeContact, MarqueeName} from '@/components/About/Marquee';
import Fun from '@/components/About/Fun';
import Link from 'next/link';
import {useFetchAbout} from '@/utils/useSanityData';
import {useRouter} from 'next/router';
import BlockContent from '@/utils/sanity/BlockContent';

const About: FunctionComponent = () => {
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

            <Fun />
        </div>
    );
};

export default About;
