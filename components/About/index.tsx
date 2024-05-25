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

interface AboutProps {
    readonly data?: any;
    readonly showAboutContainer: boolean;
}

const About: FunctionComponent<AboutProps> = ({data, showAboutContainer}) => {
    const pathname = usePathname()
    const router = useRouter();
    const t = router.locale === "cs" ? cs : en;

    const [time, setTime] = useState<undefined | string>(undefined)
    const [working, setWorking] = useState (false);

    const convertToTwoDigit = (number: number) => {
        return number.toLocaleString('en-US', {
            minimumIntegerDigits: 2
        })
    }

    useEffect(() => {
        const intervalId = setInterval(() => {
            const date = ZonedDateTime.now(ZoneId.of("Europe/Prague"))

            if (date.dayOfWeek().value() < 6 &&
                date.hour() >= 9 && date.hour() < 18) {
                setWorking(true);
            } else {
                setWorking(false);
            }

            const minutes = convertToTwoDigit(date.minute());
            const hours = convertToTwoDigit(date.hour());
            const seconds = convertToTwoDigit(date.second());

            setTime(`${hours}:${minutes}:${seconds}`)

        }, 1000)

        return () => clearInterval(intervalId);
    }, [])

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
                    {time &&
                        <>
                            {working ?
                                <>
                                    <br/>{t.Working}
                                </>
                                :
                                <>
                                    {t.NotWorking}<br/>
                                    {t.NotWorkingWait}
                                </>
                            }
                        </>
                    }
                </div>
                <div className={styles.aboutTimeBarcode}>
                    <Barcode value={time ?? '00:00:00'} displayValue={false} />
                </div>
                <div className={styles.aboutTime}>
                    {time}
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
