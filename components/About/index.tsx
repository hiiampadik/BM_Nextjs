import {usePathname} from 'next/navigation';

'useClient'
import React, {FunctionComponent, useState} from 'react';
import styles from './index.module.scss';
import {MarqueeContact} from './Marquee';
import {classNames} from '../../utils/classNames';
import {useRouter} from 'next/router';
import BlockContent from '../../utils/sanity/BlockContent';
import Figure from '@/utils/sanity/Figure';
import Fun from '@/components/Fun';
import cs from '@/components/Languages/cs';
import en from '@/components/Languages/en';


interface AboutProps {
    readonly data?: any;
    readonly showAboutContainer: boolean;
}

const About: FunctionComponent<AboutProps> = ({data, showAboutContainer}) => {
    const pathname = usePathname()
    const router = useRouter();

    if (pathname === null || pathname !== '/') {
        return <></>
    }

    return (
        <div className={classNames([styles.aboutContainer, showAboutContainer && styles.showContainer])}>

            <div className={styles.aboutHeader}>
                <div className={styles.aboutName}/>
                {router?.locale === "cs" ?
                    <div className={styles.aboutFocus}>
                        <div><span>1</span> Grafický Design</div>
                        <div><span>2</span>Web Design</div>
                        <div><span>3</span>Front‑end <small>(React.js, Next.js, TypeScript)</small></div>
                        <div><span>4</span>Jedna sedmina{' '}
                            <a href="https://www.instagram.com/zkrat.kolektiv/">Zkrat Col.</a>
                        </div>
                    </div>
                    :
                    <div className={styles.aboutFocus}>
                        <div><span>1</span>Graphic Design</div>
                        <div><span>2</span>Web Design</div>
                        <div><span>3</span>Front‑end <small>(React.js, Next.js, TypeScript)</small></div>
                        <div><span>4</span>One Seventh of{' '}
                            <a href="https://www.instagram.com/zkrat.kolektiv/">Zkrat Col.</a>
                        </div>
                    </div>
                }
            </div>

            <div className={styles.aboutBio}/>
            <div className={classNames([styles.aboutStudies])}>
                <BlockContent blocks={data?.studies} />
            </div>

            <div className={classNames([styles.aboutContact])}>
                <MarqueeContact />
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


            {/*<Fun />*/}

        </div>
    );

};

export default About;
