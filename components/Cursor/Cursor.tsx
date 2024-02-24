'use client'
import useMousePosition from '@/components/Cursor/useMousePosition';
import Image from 'next/image'
import styles from './index.module.scss'
import cursorDefault from '../../public/cursor.svg'
import React, {FunctionComponent} from 'react';


interface CursorProps {
    readonly cursorSize: number;
}

const Cursor: FunctionComponent<CursorProps> = ({cursorSize}) => {
    const {x, y} = useMousePosition()

    return (
        <div className={styles.cursorContainer}
             style={{
                 transform: `translate(${x}px, ${y}px)`
             }}
        >
            {x && y &&
                <Image
                    src={cursorDefault}
                    alt={'cursor image'}
                    width={cursorSize}
                    height={cursorSize}
                />
            }
        </div>
    );
};

export default Cursor