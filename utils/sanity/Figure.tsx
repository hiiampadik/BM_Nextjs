'use client'

import imageUrlBuilder from "@sanity/image-url";
import client from "../../client";
import Image from "next/image";
import {FunctionComponent, useState} from 'react';
import { getImageDimensions } from '@sanity/asset-utils';
import {classNames} from '@/utils/classNames';
import styles from './Figure.module.scss';

const builder = imageUrlBuilder(client);

const sanityLoader = ({src, width, quality}: { src: string; width: number; quality?: number }) => {
    const url = new URL(src);
    url.searchParams.set('w', String(width));
    if (quality) url.searchParams.set('q', String(quality));
    return url.toString();
};

interface FigureProps {
    readonly image: any;
    readonly alt?: string
    readonly className?: string
}


const Figure: FunctionComponent<FigureProps> = ({image, alt, className}) => {
    const {width, height} = getImageDimensions(image);
    const [loaded, setLoaded] = useState<boolean>(false)

    return (
    <Image
        loader={sanityLoader}
        src={builder.image(image).auto("format").url()}
        sizes="(max-width: 1024px) 110vw, 55vw"
        width={width}
        height={height}
        alt={alt ?? ''}
        onLoad={() => setLoaded(true)}
        className={classNames([loaded ? styles.loaded : styles.loading, className])}
    />
  )
}

export default Figure