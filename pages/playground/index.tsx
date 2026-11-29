import React, {useContext, useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {useLocale, useLocalizeHref} from '@/utils/locale';
import Layout from '@/components/Layout';
import SketchCanvas from '@/components/Playground/SketchCanvas';
import {CursorContext, CursorSVG} from '@/components/CustomStyles';
import {SOURCE_URL, sketches} from '@/playground/registry';
import styles from './index.module.scss';

const PLAYGROUND_DESCRIPTION = {
    cs: 'Interaktivní experimenty a generativní skici v p5.js.',
    en: 'Interactive experiments and generative sketches made with p5.js.',
};

export default function Playground() {
    const isCs = useLocale() === 'cs';
    const localizeHref = useLocalizeHref();
    const {setCursorType} = useContext(CursorContext);
    const [titleLoaded, setTitleLoaded] = useState(false);

    return (
        <Layout title="Playground" seoDescription={PLAYGROUND_DESCRIPTION}>
            <section className={styles.overview}>
                <header className={styles.overviewHeader}>
                    <a href={SOURCE_URL} target={'_blank'} rel={'noreferrer'} className={styles.overviewSource}>
                        GitHub
                    </a>
                    <h1 className={styles.overviewTitle}>
                        <Image priority={true}
                               src={'/playgroundTitle.svg'}
                               alt={'Playground'}
                               width={0}
                               height={0}
                               onLoad={() => setTitleLoaded(true)}
                               className={titleLoaded ? styles.loaded : styles.loading}
                        />
                    </h1>
                </header>

                <div className={styles.grid}>
                    {sketches.map((entry) => {
                        const title = isCs ? entry.title.cs : entry.title.en;
                        return (
                            <Link key={entry.slug}
                                  href={localizeHref(`/playground/${entry.slug}`)}
                                  className={styles.gridItem}
                                  onMouseEnter={() => setCursorType(CursorSVG.EYES)}
                                  onMouseLeave={() => setCursorType(undefined)}
                            >
                                <h2>{title} ({entry.year})</h2>
                                <div className={styles.cover}>
                                    {entry.cover ?
                                        <Image src={entry.cover}
                                               alt={`${entry.title.en} – Cover Image`}
                                               fill={true}
                                               sizes={'(max-width: 1024px) 100vw, 50vw'}
                                        />
                                        :
                                        <SketchCanvas entry={entry} className={styles.canvas}/>
                                    }
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>
        </Layout>
    );
}
