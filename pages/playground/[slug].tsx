import React from 'react';
import {useRouter} from 'next/router';
import {GetStaticPaths, GetStaticProps} from 'next';
import Layout from '@/components/Layout';
import SketchCanvas from '@/components/Playground/SketchCanvas';
import SketchList from '@/components/Playground/SketchList';
import {findSketch, sketches} from '@/playground/registry';
import styles from './index.module.scss';

interface PlaygroundSketchProps {
    readonly slug: string;
}

// _app.tsx předává props stránkám zabalené v `pageProps`.
export default function PlaygroundSketch({pageProps}: { pageProps: PlaygroundSketchProps }) {
    const router = useRouter();
    const isCs = router.locale === 'cs';
    const entry = findSketch(pageProps.slug);

    if (!entry) {
        return null;
    }

    return (
        <Layout title={isCs ? entry.title.cs : entry.title.en} seoDescription={entry.description}>
            <section className={styles.info}>
                <div className={styles.titleContainer}>
                    <h1>{isCs ? entry.title.cs : entry.title.en}</h1>
                </div>
                <div className={styles.meta}>{entry.year} — p5.js</div>
                <p className={styles.text}>{isCs ? entry.description.cs : entry.description.en}</p>
                <SketchList heading="Playground" activeSlug={entry.slug} showDescriptions={false}/>
            </section>
            <section className={styles.stage}>
                <SketchCanvas key={entry.slug} entry={entry} className={styles.canvas}/>
            </section>
        </Layout>
    );
}

export const getStaticPaths: GetStaticPaths = async () => ({
    paths: sketches.flatMap(({slug}) => ['cs', 'en'].map((locale) => ({params: {slug}, locale}))),
    fallback: false,
});

export const getStaticProps: GetStaticProps<PlaygroundSketchProps> = async (context) => {
    const slug = context.params?.slug;
    if (typeof slug !== 'string' || !findSketch(slug)) {
        return {notFound: true};
    }
    return {props: {slug}};
};
