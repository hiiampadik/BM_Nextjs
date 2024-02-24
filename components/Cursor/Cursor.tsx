'use client'
import useMousePosition from '@/components/Cursor/useMousePosition';
import Image from 'next/image'
import styles from './index.module.scss'
import cursorDefault from '../../public/cursor.svg'
import cursorEyes from '../../public/cursor2.svg'
import React, {FunctionComponent} from 'react';

export enum CursorType {
    DEFAULT = 'DEFAULT',
    EYES = 'EYES',
}

interface CursorProps {
    readonly cursorSize: number;
    readonly cursorType: CursorType
}

const Cursor: FunctionComponent<CursorProps> = ({cursorSize, cursorType}) => {
    const {x, y} = useMousePosition()

    return (
        <div className={styles.cursorContainer}
             style={{
                 transform: `translate(${x}px, ${y}px)`
             }}
        >
            {x && y &&
                <Image
                    src={cursorType === CursorType.DEFAULT ? cursorDefault : cursorEyes}
                    alt={'cursor image'}
                    width={cursorSize}
                    height={cursorSize}
                />
            }
        </div>
    );
};

export default Cursor