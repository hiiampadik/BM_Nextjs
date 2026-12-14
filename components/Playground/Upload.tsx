'use client'
import React, {FunctionComponent, useRef, useState} from 'react';
import {classNames} from '@/utils/classNames';
import styles from './Upload.module.scss';

interface UploadProps {
    readonly label: string;
    /** Text inside the box */
    readonly hint: string;
    /** `accept` of the file input */
    readonly accept: string;
    readonly onFiles: (files: File[]) => void;
    /** Text of the button that opens the gallery; without it there's no button */
    readonly galleryLabel?: string;
    readonly onOpenGallery?: () => void;
}

/** Dashed box: a click opens the file picker, files can also be dropped right on it */
const Upload: FunctionComponent<UploadProps> = ({label, hint, accept, onFiles, galleryLabel, onOpenGallery}) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [over, setOver] = useState(false);

    return (
        <div className={styles.upload}>
            <span>{label}</span>
            <button type={'button'}
                    className={classNames([styles.box, over && styles.boxOver])}
                    onClick={() => inputRef.current?.click()}
                    onDragOver={(event) => {
                        event.preventDefault();
                        setOver(true);
                    }}
                    onDragLeave={() => setOver(false)}
                    onDrop={() => setOver(false)}
            >
                <span className={styles.plus} aria-hidden={true}>+</span>
                {hint}
            </button>
            {galleryLabel && onOpenGallery &&
                <button type={'button'} className={styles.gallery} onClick={onOpenGallery}>
                    {galleryLabel}
                </button>
            }
            <input ref={inputRef}
                   type={'file'}
                   accept={accept}
                   multiple={true}
                   hidden={true}
                   onChange={(event) => {
                       const files = [...(event.target.files ?? [])];
                       // Cleared, so picking the same file again fires the change once more
                       event.target.value = '';
                       if (files.length > 0) {
                           onFiles(files);
                       }
                   }}
            />
        </div>
    );
};

export default Upload;
