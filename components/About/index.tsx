import {usePathname} from 'next/navigation';

'useClient'
import React, {FunctionComponent, useEffect, useState} from 'react';
import styles from './index.module.scss';
import {MarqueeContact} from './Marquee';
import {classNames} from '../../utils/classNames';
import {useRouter} from 'next/router';
import BlockContent from '../../utils/sanity/BlockContent';
import {ZonedDateTime, ZoneId} from '@js-joda/core';
import '@js-joda/timezone'
import Barcode from 'react-barcode';
import cs from '@/components/Languages/cs';
import en from '@/components/Languages/en';
import {CursorSVG} from '@/components/CustomStyles';

interface AboutProps {
    readonly data?: any;
    readonly showAboutContainer: boolean;
    readonly time: string
    readonly working: boolean
    readonly nextWorkingDay: string
    readonly dayOfWeek: string
}

const About: FunctionComponent<AboutProps> = (
    {data,
        showAboutContainer,
        time,
        working,
        nextWorkingDay,
        dayOfWeek
    }) => {
    const pathname = usePathname()
    const router = useRouter();
    const t = router.locale === "cs" ? cs : en;

    if (pathname === null || pathname !== '/') {
        return <></>
    }

    return (
        <div className={classNames([styles.aboutContainer, showAboutContainer && styles.showContainer])}>

            <div className={styles.aboutHeader}>
                <div className={styles.aboutName}/>
                {router?.locale === "cs" ?
                    <div className={styles.aboutFocus}>
                        <div><span>1</span>Grafický Design</div>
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

            <MarqueeContact />

            <div>
                <div className={styles.aboutBio}/>
                <div className={classNames([styles.aboutStudies])}>
                    <BlockContent blocks={data?.studies} />
                </div>
            </div>

            <div className={styles.aboutTimeContainer}>
                <div className={styles.aboutWorking}>
                    {working ?
                        <>
                            {t.Working}
                            <div className={styles.aboutWorkingUntil}>
                                <div>{t.Until}</div>
                                <div>{t.WorkingEnd}</div>
                            </div>
                        </>
                        :
                        <>
                            {t.NotWorking}
                            <div className={styles.aboutWorkingUntil}>
                                <div>{t.Until}</div>
                                <div>{nextWorkingDay}</div>
                                <div>{t.WorkingStart}</div>
                            </div>
                        </>
                    }
                </div>
                <div className={styles.aboutTimeBarcode}>
                    <Barcode value={'96 02 06'} displayValue={false} />
                </div>
                <div className={styles.aboutTime}>
                    {working ?
                        <>
                            <div>{time}</div>
                            <div className={styles.tiny}>{t.Prague}</div>
                        </>
                        :
                        <>
                            <div>{dayOfWeek}</div>
                            <div>{time}</div>
                            <div className={styles.tiny}>{t.Prague}</div>
                        </>
                    }
                </div>
            </div>

            {/*<>{}</>*/}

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
