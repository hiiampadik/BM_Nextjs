import {usePathname} from 'next/navigation';

'useClient'
import React, {FunctionComponent, useState} from 'react';
import styles from './index.module.scss';
import {MarqueeContact, MarqueeName} from './Marquee';
import {classNames} from '../../utils/classNames';
import {useRouter} from 'next/router';
import BlockContent from '../../utils/sanity/BlockContent';
import Figure from '@/utils/sanity/Figure';
import Fun from '@/components/Fun';
import cs from '@/components/Languages/cs';
import en from '@/components/Languages/en';
import {router} from 'next/client';


interface AboutProps {
    readonly data?: any;
    readonly showAboutContainer: boolean;
}

const About: FunctionComponent<AboutProps> = ({data, showAboutContainer}) => {
    const pathname = usePathname()
    const t = router.locale === "cs" ? cs : en;

    if (pathname === null || pathname !== '/') {
        return <></>
    }

    return (
        <div className={classNames([styles.aboutContainer, showAboutContainer && styles.showContainer])}>
            <BlockContent blocks={data?.focus} className={styles.aboutFocus} />


            <div className={classNames([styles.aboutStudies])}>
                <BlockContent blocks={data?.studies} />
            </div>

            {/*<div className={styles.aboutClients}>*/}
            {/*    {t.Clients}{' '}*/}

            {/*    <div className={styles.aboutClientsImages}>*/}
            {/*        {data.clients.logos.images.map((image: any, index: number) => {*/}
            {/*            return (*/}
            {/*                <Figure*/}
            {/*                    key={index}*/}
            {/*                    image={image}*/}
            {/*                    alt={'logo'}*/}
            {/*                />*/}
            {/*            )*/}
            {/*        })}*/}
            {/*    </div>*/}
            {/*</div>*/}

            <MarqueeContact />
            <MarqueeName />

            {/*<Fun />*/}

        </div>
    );

};

export default About;
