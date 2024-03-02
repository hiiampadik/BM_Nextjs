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

    const [cursorSize, setCursorSize] = useState(0)
    const [cursorType, setCursorType] = useState<CursorType>(CursorType.DEFAULT)

    const handleCursorSize = () => {
        const newSize = (cursorSize + 1) % 3
        setCursorSize(newSize)
    }

    const {data: projects, loading} = useFetchProjects()

    return (
        <Layout>
            {!loading &&
                <>
                    <About handleCursorSize={() => handleCursorSize()} cursorSize={cursorSize} handleCursorType={setCursorType}/>
                    <Cursor cursorSize={50 + cursorSize * 400} cursorType={cursorType}/>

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