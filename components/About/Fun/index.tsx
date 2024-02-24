import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';


interface FunProps {
    readonly handleCursorSize: () => void;
    readonly cursorSize: number
}

const Fun: FunctionComponent<FunProps> = ({handleCursorSize, cursorSize}) => {

    return (
        <div className={styles.funContainer} onClick={handleCursorSize}>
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
