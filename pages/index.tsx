'use client'
import Projects from '@/components/Projects';
import About from '@/components/About';
import styles from './page.module.scss';
import Cursor, {CursorType} from '@/components/Cursor/Cursor';
import React, {useState} from 'react';
import Layout from '@/components/Layout';
import Filter from '@/components/Filter';
import {useFetchProjects} from '@/utils/useSanityData';
import Language from '@/components/Language';

export default function Home() {
    const {data: projects, loading} = useFetchProjects()

    return (
        <Layout>
            {!loading &&
                <>
                    <About />

                    <div className={styles.rightContainer}>
                        {projects &&
                            <>
                                <div className={styles.rightContainerTop}>
                                    <Filter projects={projects} handleFilter={() => {}}/>
                                    <Language />
                                </div>
                                <Projects projects={projects} />
                            </>

                        }
                    </div>
                </>
            }
        </Layout>
    );
}