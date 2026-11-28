import Projects from '../components/Projects';
import styles from './page.module.scss';
import Layout from '../components/Layout';
import Filter from '../components/Filter';
import React from 'react';
import {sanityFetch} from '@/client';
import {QUERY_ABOUT, QUERY_PROJECTS} from '@/sanity/queries';
import {Project as ProjectClass} from '@/components/Projects/Project';

export default function Home({pageProps}: any) {
    const projects: ProjectClass[] = pageProps.projects

    return (
        <Layout about={pageProps.about}>
            <section className={styles.rightContainer}>
                <Filter projects={projects}/>
                <Projects projects={projects}/>
            </section>
        </Layout>
    );
}

export async function getStaticProps() {
    const data = await sanityFetch({query: QUERY_PROJECTS, tags: ['projects']});
    const about = await sanityFetch({query: QUERY_ABOUT, tags: ['about']});

    return {
        props: {
            projects: data,
            about: about,
        },
        ...(process.env.GITHUB_PAGES !== 'true' && {revalidate: 259200}),
    };
}

