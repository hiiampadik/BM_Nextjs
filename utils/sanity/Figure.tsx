import imageUrlBuilder from "@sanity/image-url";
import client from "../../client";
import Image from "next/image";
import {FunctionComponent} from 'react';
import { getImageDimensions } from '@sanity/asset-utils';

const builder = imageUrlBuilder(client);

interface FigureProps {
    readonly image: any;
    readonly alt?: string
    readonly className?: string
    readonly placeholderBlur?: boolean
}


const Figure: FunctionComponent<FigureProps> = ({image, alt, className, placeholderBlur = false}) => {

    const getWidth = () => {
        return 600
    }

    const getHeight = () => {
        const multiply = getImageDimensions(image).width / 600;
        return getImageDimensions(image).height / multiply
    }

  return (
    <Image
      className={className}
      sizes="(max-width: 1024px) 110vw, 55vw"
      width={getWidth()}
      height={getHeight()}
      src={builder.image(image).auto("format").url()}
      alt={alt ?? ''}
      // placeholder={placeholderBlur ? 'blur' : 'empty'}
      // blurDataURL={image.asset.metadata.lqip}


    />
  )
}

export default Figure