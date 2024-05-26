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
import Fun from '@/components/Fun';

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
                        <div className={styles.focusCategory}>
                            <div>1</div>
                            Grafický Design
                        </div>
                        <div className={styles.focusCategory}>
                            <div>2</div>Web Design
                        </div>
                        <div className={styles.focusCategory}>
                            <div>3</div>Front‑end <small>(React.js, Next.js, TypeScript)</small>
                        </div>
                        <div className={styles.focusCategory}>
                            <div>4</div>Jedna sedmina{' '}
                            <a href="https://www.instagram.com/zkrat.kolektiv/">Zkrat Col.</a>
                        </div>
                    </div>
                    :
                    <div className={styles.aboutFocus}>
                        <div className={styles.focusCategory}>
                            <div>1</div>
                            Graphic Design
                        </div>
                        <div className={styles.focusCategory}>
                            <div>2</div>Web Design
                        </div>
                        <div className={styles.focusCategory}>
                            <div>3</div>
                            Front‑end <small>(React.js, Next.js, TypeScript)</small>
                        </div>
                        <div className={styles.focusCategory}>
                            <div>4</div>
                            One Seventh of{' '}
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
                {working ?
                        <div className={styles.aboutWorkingUntil}>
                            <div>{t.Working}</div>
                            <div>{t.Until}</div>
                            <div>{t.WorkingEnd}</div>
                        </div>
                    :
                        <div className={styles.aboutWorkingUntil}>
                            <div>{t.NotWorking}</div>
                            <div>{t.Until}</div>
                            <div>{nextWorkingDay}</div>
                            <div>{t.WorkingStart}</div>
                        </div>
                }
                <div className={styles.aboutBarcode}>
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


            <Fun />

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


        </div>
    );

};

export default About;
