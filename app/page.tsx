'use client'
import Projects from '@/components/Projects';
import About from '@/components/About';
import styles from './page.module.scss';
import Cursor from '@/components/Cursor/Cursor';
import React, {useState} from 'react';

export default function Home() {

    const [cursorSize, setCursorSize] = useState(0)
    const handleCursorSize = () => {
        const newSize = (cursorSize + 1) % 3
        setCursorSize(newSize)
    }

  return (
    <main className={styles.homepageContainer}>
        <Projects />
        <About handleCursorSize={() => handleCursorSize()} cursorSize={cursorSize}/>

        <Cursor cursorSize={50 + cursorSize * 400}/>
    </main>
  );
}


