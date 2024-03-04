'use client'
import Projects from '@/components/Projects';
import About from '@/components/About';
import styles from './page.module.scss';
import Cursor, {CursorType} from '@/components/CustomStyles/Cursor';
import React, {useState} from 'react';
import Layout from '@/components/Layout';
import Filter from '@/components/Filter';
import {useFetchAbout, useFetchProjects} from '@/utils/useSanityData';
import Language from '@/components/Language';
import Loading from '@/components/Loading';

export default function Home() {
    const {data: projects, loading: loadingProjects} = useFetchProjects()
    const {data: about, loading: loadingAbout} = useFetchAbout()

    return (
        <Layout>
            {!loadingProjects && !loadingAbout ?
                <>
                    <About data={about} />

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
                :
                <Loading />
            }
        </Layout>
    );
}