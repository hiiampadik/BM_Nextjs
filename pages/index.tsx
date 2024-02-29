'use client'
import Projects from '@/components/Projects';
import About from '@/components/About';
import styles from './page.module.scss';
import Cursor, {CursorType} from '@/components/Cursor/Cursor';
import React, {useState} from 'react';
import Layout from '@/components/Layout';

export default function Home() {

    const [cursorSize, setCursorSize] = useState(0)
    const [cursorType, setCursorType] = useState<CursorType>(CursorType.DEFAULT)

    const handleCursorSize = () => {
        const newSize = (cursorSize + 1) % 3
        setCursorSize(newSize)
    }
  return (
      <Layout>
        <div className={styles.homepageContainer}>
            <About handleCursorSize={() => handleCursorSize()} cursorSize={cursorSize} handleCursorType={setCursorType}/>
            <Projects />

            <Cursor cursorSize={50 + cursorSize * 400} cursorType={cursorType}/>
        </div>
      </Layout>
  );
}


