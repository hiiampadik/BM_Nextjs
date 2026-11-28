import React, {useState} from 'react';
import {useRouter} from 'next/router';
import Layout from '@/components/Layout';
import SketchCanvas from '@/components/Playground/SketchCanvas';
import SketchList from '@/components/Playground/SketchList';
import {sketches} from '@/playground/registry';
import styles from './index.module.scss';

const PLAYGROUND_DESCRIPTION = {
    cs: 'Interaktivní experimenty a generativní skici v p5.js.',
    en: 'Interactive experiments and generative sketches made with p5.js.',
};

export default function Playground() {
    const router = useRouter();
    const isCs = router.locale === 'cs';

    // Vpravo běží náhled — výchozí je první projekt, najetí myší na seznam ho přepne.
    const [preview, setPreview] = useState(sketches[0]);

    return (
        <Layout title="Playground" seoDescription={PLAYGROUND_DESCRIPTION}>
            <section className={styles.info}>
                <div className={styles.titleContainer}>
                    <h1>Playground</h1>
                </div>
                <p className={styles.text}>{isCs ? PLAYGROUND_DESCRIPTION.cs : PLAYGROUND_DESCRIPTION.en}</p>
                <SketchList
                    heading={isCs ? 'Projekty' : 'Projects'}
                    activeSlug={preview?.slug}
                    onHover={setPreview}
                />
            </section>
            <section className={styles.stage}>
                {preview ?
                    <SketchCanvas key={preview.slug} entry={preview} className={styles.canvas}/>
                    :
                    <div className={styles.placeholder}>{isCs ? 'Zatím prázdno' : 'Nothing here yet'}</div>
                }
            </section>
        </Layout>
    );
}
