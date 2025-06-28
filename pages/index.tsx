import Projects from '../components/Projects';
import styles from './page.module.scss';
import Layout from '../components/Layout';
import Filter from '../components/Filter';
import React from 'react';
import {sanityFetch} from '@/client';
import {QUERY_PROJECTS} from '@/sanity/queries';
import {Project as ProjectClass} from '@/components/Projects/Project';

export default function Home({pageProps}: any) {
    const projects: ProjectClass[] = pageProps.projects

    return (
        <Layout>
            <section className={styles.rightContainer}>

                <Filter projects={projects}/>
                <Projects projects={projects}/>
            </section>
        </Layout>
    );
}

export async function getStaticProps() {
    const data = await sanityFetch({query: QUERY_PROJECTS, useCdn: false});

    return {
        props: {
            projects: data,
        },
        revalidate: 86400,
    };
}

