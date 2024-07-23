'useClient'
import {usePathname} from 'next/navigation';
import React, {FunctionComponent, useContext, useState} from 'react';
import styles from './index.module.scss';
import {MarqueeContact} from './Marquee';
import {classNames} from '@/utils/classNames';
import {useRouter} from 'next/router';
import BlockContent from '../../utils/sanity/BlockContent';
import '@js-joda/timezone'
import Barcode from 'react-barcode';
import cs from '@/components/Languages/cs';
import en from '@/components/Languages/en';
import Fun from '@/components/Fun';
import {CursorContext, CursorSVG} from '@/components/CustomStyles';
import Link from '@/components/Link';
import Image from 'next/image';
import {useWorking} from '@/utils/useWorking';


interface AboutProps {
    readonly data?: any;
    readonly showAboutContainer: boolean;
    readonly time?: string
    readonly working?: boolean
    readonly nextWorkingDay?: string
    readonly dayOfWeek?: string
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
    const {setCursorType } = useContext(CursorContext);
    const t = router.locale === "cs" ? cs : en;

    const {
        loading : loadingAbout
    } = useWorking()

    const [bioLoaded, setBioLoaded] = useState(false)
    const [nameLoaded, setNameLoaded] = useState(false)

    if (pathname === null || pathname !== '/') {
        return <></>
    }

    return (
        <div className={classNames([styles.aboutContainer, showAboutContainer && styles.showContainer])}>
            <div className={styles.aboutHeader}>
                <Image priority={true}
                       src={`/BM2.svg`}
                       alt={'Graphics with name Bronislav Musil'}
                       width={0}
                       height={0}
                       sizes={'50vw'}
                       onLoad={() => setNameLoaded(true)}
                       className={classNames([styles.aboutName, nameLoaded ? styles.loaded : styles.loading])}
                />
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
                            <Link href="https://www.instagram.com/zkrat.kolektiv/">
                                Zkrat Col.
                            </Link>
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
                            <Link href="https://www.instagram.com/zkrat.kolektiv/">
                                Zkrat Col.
                            </Link>
                        </div>
                    </div>
                }
            </div>

            <MarqueeContact />

            <div>
                <Image
                    priority={true}
                    src={`/Bio.svg`}
                    alt={'Graphics with section title - Bio'}
                    width={0}
                    height={0}
                    sizes={'50vw'}
                    onLoad={() => setBioLoaded(true)}
                    className={classNames([styles.aboutBio, bioLoaded ? styles.loaded : styles.loading])}
                />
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
                            <div>{time ?? '00:00:00'}</div>
                            <div className={styles.tiny}>{t.Prague}</div>
                        </>
                        :
                        <>
                            <div>{dayOfWeek}</div>
                            <div>{time ?? '00:00:00'}</div>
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
