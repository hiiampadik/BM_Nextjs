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
    const router = useRouter();
    const pathname = usePathname()

    const [clients, setClients] = useState(false)
    const [fun, setFun] = useState(false)

    if (pathname === null || pathname !== '/') {
        return <></>
    }

    return (
        <div className={classNames([styles.aboutContainer, showAboutContainer && styles.showContainer])}>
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
            <div className={styles.aboutTabs}>
                <div className={classNames([styles.aboutClients])}>
                    <div className={classNames([styles.inner, clients && styles.expand])}
                         onMouseEnter={() => setClients(true)}
                         onMouseLeave={() => setClients(false)}
                    >
                        <div className={styles.header}
                             onClick={() => setClients(e => !e)}
                        >
                            <div className={styles.icon}></div>
                            <h2>Clients</h2>
                        </div>
                        <div className={styles.content}>
                            {data.clients.logos.images.map((image: any, index: number) => {
                                return (
                                    <img width={50} key={index} src={image} alt={'logo'}></img>
                                )
                            })}
                        </div>

                    </div>
                </div>
                <div className={classNames([styles.aboutFun])}>
                    <div className={classNames([styles.inner, fun && styles.expand])}
                         onMouseEnter={() => setFun(true)}
                         onMouseLeave={() => setFun(false)}
                    >
                        <div className={styles.header}
                             onClick={() => setFun(e => !e)}
                        >
                            <div className={styles.icon}></div>
                            <h2>Fun Zone</h2>
                        </div>
                        <Fun />
                    </div>
                </div>
            </div>


        </div>
    );

};

export default About;
