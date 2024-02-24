'use client'
import Projects from '@/components/Projects';
import About from '@/components/About';
import styles from './page.module.scss';
import Cursor, {CursorType} from '@/components/Cursor/Cursor';
import React, {useState} from 'react';

export default function Home() {

    const [cursorSize, setCursorSize] = useState(0)
    const [cursorType, setCursorType] = useState<CursorType>(CursorType.DEFAULT)

    const handleCursorSize = () => {
        const newSize = (cursorSize + 1) % 3
        setCursorSize(newSize)
    }

  return (
    <main className={styles.homepageContainer}>
        <Projects />
        <About handleCursorSize={() => handleCursorSize()} cursorSize={cursorSize} handleCursorType={setCursorType}/>

        <Cursor cursorSize={50 + cursorSize * 400} cursorType={cursorType}/>
    </main>
  );
}


