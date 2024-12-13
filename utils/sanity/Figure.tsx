'use client'

import imageUrlBuilder from "@sanity/image-url";
import client from "../../client";
import Image from "next/image";
import {FunctionComponent, useEffect, useRef, useState} from 'react';
import { getImageDimensions } from '@sanity/asset-utils';
import {classNames} from '@/utils/classNames';
import styles from './Figure.module.scss';

const builder = imageUrlBuilder(client);

interface FigureProps {
    readonly image: any;
    readonly alt?: string
    readonly className?: string
    readonly placeholderBlur?: boolean
}


const Figure: FunctionComponent<FigureProps> = ({image, alt, className, placeholderBlur = false}) => {
    const WIDTH = 10
    const getHeight = () => {
        const multiply = getImageDimensions(image).width / WIDTH;
        return getImageDimensions(image).height / multiply
    }

    const [loaded, setLoaded] = useState<boolean>(false)

    const imgRef = useRef<HTMLImageElement | null>(null);
    useEffect(() => {
        if (imgRef.current?.complete) {
            setLoaded(true);
        }
    }, []);

    return (
    <img
        ref={imgRef}
        onLoad={() => setLoaded(true)}
        className={classNames([loaded ? styles.loaded : styles.loading, className])}
        sizes="(max-width: 1024px) 110vw, 55vw"
        width={WIDTH}
        height={getHeight()}
        alt={alt ?? ''}
        srcSet={`
                      ${builder
          .image(image)
          .auto("format")
          .width(320)
          .url()} 320w,
                      ${builder
          .image(image)
          .auto("format")
          .width(480)
          .url()} 480w,
                      ${builder
          .image(image)
          .auto("format")
          .width(800)
          .url()} 800w,
                      ${builder
          .image(image)
          .auto("format")
          .width(1300)
          .url()} 1300w,
                      ${builder
          .image(image)
          .auto("format")
          .width(1600)
          .url()} 1600w,
                      ${builder
          .image(image)
          .auto("format")
          .width(2000)
          .url()} 2000w,
                    `}

    />
  )
}

export default Figure