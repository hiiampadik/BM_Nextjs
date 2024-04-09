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


interface AboutProps {
    readonly data?: any;
    readonly showAboutContainer: boolean;
}

const About: FunctionComponent<AboutProps> = ({data, showAboutContainer}) => {
    const pathname = usePathname()

    if (pathname === null || pathname !== '/') {
        return <></>
    }

    return (
        <div className={classNames([styles.aboutContainer, showAboutContainer && styles.showContainer])}>
            <BlockContent blocks={data?.focus} className={styles.aboutFocus} />

            <MarqueeContact />

            <div className={styles.aboutBottom}>
                <div className={classNames([styles.aboutStudies])}>
                    <BlockContent blocks={data?.studies} />
                </div>
            </div>

            <MarqueeName />

            {/*<div className={styles.aboutTabs}>*/}
            {/*    <div className={classNames([styles.aboutClients])}>*/}
            {/*        */}
            {/*            <div*/}
            {/*            >*/}
            {/*                <div className={styles.icon}></div>*/}
            {/*                <h2>Clients</h2>*/}
            {/*            </div>*/}
            {/*            <div className={styles.content}>*/}
            {/*                {data.clients.logos.images.map((image: any, index: number) => {*/}
            {/*                    return (*/}
            {/*                        <img width={50} key={index} src={image} alt={'logo'}></img>*/}
            {/*                    )*/}
            {/*                })}*/}
            {/*            </div>*/}
            {/*        */}
            {/*    </div>*/}
            {/*</div>*/}

            {/*<Fun />*/}

        </div>
    );

};

export default About;
