'use client'

import Projects from '../components/Projects';
import styles from './page.module.scss';
import Layout from '../components/Layout';
import Filter from '../components/Filter';
import { useFetchProjects} from '@/utils/useSanityData';
import React from 'react';
import {useSearchParams} from 'next/navigation';

export default function Home() {
    const {data: projects} = useFetchProjects()
    const searchParams = useSearchParams()
    const filter = searchParams?.get('filter')

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Project',
        name: filter ? filter : 'Homepage',
        description: filter ? filter + " Projects" : "Graphic Designer and Programmer based in Prague, Czech Republic"
    }

    return (
        <Layout loading={projects === null}>
            {projects &&
                <section className={styles.rightContainer}>
                    <script
                        type="application/ld+json"
                        dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}}
                    />

                    <Filter projects={projects}/>
                    <Projects projects={projects}/>
                </section>
            }
        </Layout>
    );
}

