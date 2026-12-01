'use client'
import React, {FunctionComponent} from 'react';
import {tileDimensions} from '@/playground/lib/grid';
import styles from './RatioPicker.module.scss';

interface RatioPickerProps {
    /** Only for screen readers, the previews explain the options */
    readonly label: string;
    /** Tile ratio as a string, see playground/lib/grid.ts */
    readonly value: string;
    readonly options: readonly number[];
    readonly onChange: (value: string) => void;
}

// Size of the longer side of the tile preview, in px
const PREVIEW_SIZE = 12;

/** Tile of the ratio at PREVIEW_SIZE and its proportions as width:height in the smallest whole numbers, e.g. `1:2` */
const preview = (ratio: number) => {
    const {tileWidth, tileHeight} = tileDimensions({tileSize: String(PREVIEW_SIZE), tileRatio: String(ratio)});
    const shorter = Math.min(tileWidth, tileHeight);
    return {width: tileWidth, height: tileHeight, text: `${Math.round(tileWidth / shorter)}:${Math.round(tileHeight / shorter)}`};
};

const RatioPicker: FunctionComponent<RatioPickerProps> = ({label, value, options, onChange}) => (
    <div className={styles.ratioPicker} role={'radiogroup'} aria-label={label}>
        {options.map((ratio) => {
            const {width, height, text} = preview(ratio);
            return (
                <label key={ratio} className={styles.option}>
                    <input type={'radio'}
                           name={'tile-ratio'}
                           checked={Number(value) === ratio}
                           onChange={() => onChange(String(ratio))}
                    />
                    <span className={styles.content}>
                        <span className={styles.tile} style={{width, height}}/>
                        <span>{text}</span>
                    </span>
                </label>
            );
        })}
    </div>
);

export default RatioPicker;
