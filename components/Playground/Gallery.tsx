'use client'
import React, {FunctionComponent, useRef, useState} from 'react';
import {GALLERY_DRAG_TYPE, GALLERY_TARGET_TYPE} from '@/playground/lib/gallery';
import {classNames} from '@/utils/classNames';
import FloatingWindow from './FloatingWindow';
import type {Position} from './useDrag';
import styles from './Gallery.module.scss';

/** Width in px, the page uses it to place the window inside the browser window */
export const GALLERY_WIDTH = 340;

interface GalleryProps {
    readonly title: string;
    readonly closeLabel: string;
    /** One tab per list of images, with the label of the tab and absolute paths of the images */
    readonly tabs: readonly { readonly label: string, readonly images: readonly string[], readonly target?: string }[];
    /** Called with the target of the tab while an image is dragged out of it, with undefined when the drag ends */
    readonly onDragTarget?: (target: string | undefined) => void;
    /** Adds the image with the target of its tab; called on touch screens, where images can't be dragged */
    readonly onAdd?: (url: string, target: string | undefined) => void;
    readonly position: Position;
    readonly onMove: (position: Position) => void;
    readonly onClose: () => void;
}

/**
 * Floating window with ready-made images in tabs. The images are dragged out of it onto the page,
 * where they land like dropped files (the page reads GALLERY_DRAG_TYPE).
 * On a touch screen the first tap selects an image and the second tap on it adds it (`onAdd`).
 */
const Gallery: FunctionComponent<GalleryProps> = ({title, closeLabel, tabs, onDragTarget, onAdd, position, onMove, onClose}) => {
    const [active, setActive] = useState(0);
    const images = tabs[active]?.images ?? [];
    // Image selected by a tap, waiting for the second one
    const [selected, setSelected] = useState<string | null>(null);
    // Kind of the pointer of the last press, a click of a mouse keeps doing nothing
    const pointerType = useRef('');

    const tap = (url: string) => {
        if (pointerType.current !== 'touch' || !onAdd) {
            return;
        }
        if (selected === url) {
            onAdd(url, tabs[active]?.target);
            setSelected(null);
        } else {
            setSelected(url);
        }
    };

    return (
        <FloatingWindow title={title} closeLabel={closeLabel} width={GALLERY_WIDTH} position={position} onMove={onMove} onClose={onClose}>
            <div className={styles.body}>
                <div className={styles.tabs} role={'tablist'}>
                    {tabs.map((tab, index) => (
                        <button key={tab.label}
                                type={'button'}
                                role={'tab'}
                                aria-selected={index === active}
                                className={classNames([styles.tab, index === active && styles.tabActive])}
                                onClick={() => {
                                    setActive(index);
                                    setSelected(null);
                                }}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
                <div className={styles.images} role={'tabpanel'}>
                    {images.map((url) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={url}
                             src={url}
                             alt={''}
                             title={url.split('/').pop()}
                             draggable={true}
                             className={classNames([styles.image, url === selected && styles.imageSelected])}
                             onPointerDown={(event) => {
                                 pointerType.current = event.pointerType;
                             }}
                             onClick={() => tap(url)}
                             onDragStart={(event) => {
                                 event.dataTransfer.effectAllowed = 'copy';
                                 event.dataTransfer.setData(GALLERY_DRAG_TYPE, url);
                                 const target = tabs[active]?.target;
                                 if (target) {
                                     event.dataTransfer.setData(GALLERY_TARGET_TYPE, target);
                                 }
                                 onDragTarget?.(target);
                             }}
                             onDragEnd={() => onDragTarget?.(undefined)}
                        />
                    ))}
                </div>
            </div>
        </FloatingWindow>
    );
};

export default Gallery;
