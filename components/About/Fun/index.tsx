import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';
import {CursorType} from '@/components/Cursor/Cursor';


interface FunProps {
    readonly handleCursorSize: () => void;
    readonly handleCursorType: (value: CursorType) => void;
    readonly cursorSize: number
}

const Fun: FunctionComponent<FunProps> = ({handleCursorSize, handleCursorType, cursorSize}) => {

    return (
        <div className={styles.funContainer}
             onClick={handleCursorSize}
             onMouseEnter={() => handleCursorType(CursorType.EYES)}
             onMouseLeave={() => handleCursorType(CursorType.DEFAULT)}
        >
            {cursorSize === 0 &&
                "Go BIG!"
            }

            {cursorSize === 1 &&
                "Go BIGGER!"
            }

            {cursorSize === 2 &&
                "Go HOME"
            }
        </div>
    );
};

export default Fun;
