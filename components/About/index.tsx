import {classNames} from '@/utils/classNames';

'useClient'
import React, {FunctionComponent, useState} from 'react';
import styles from './index.module.scss';
import {MarqueeContact, MarqueeName} from '@/components/About/Marquee';
import Fun from '../Fun';
import Link from 'next/link';
import {useRouter} from 'next/router';
import BlockContent from '@/utils/sanity/BlockContent';


interface AboutProps {
    readonly data?: any;
}

const About: FunctionComponent<AboutProps> = ({data}) => {
    const router = useRouter();

    const [studiesCollapsed, setStudiesCollapsed] = useState(false)

    return (
        <div className={styles.aboutContainer}>
            <Link href="/" className={styles.name}>
                Bronislav Musil
            </Link>

            <div className={styles.aboutFocus}>
                <BlockContent blocks={data?.focus} />
            </div>




            <MarqueeName />
            <MarqueeContact />


            <div className={styles.aboutBottom}>
                <div className={classNames([styles.aboutStudies])}>
                    <BlockContent blocks={data?.studies} />
                </div>
            </div>


            {/*<Fun />*/}
        </div>
    );
};

export default About;
