import imageUrlBuilder from "@sanity/image-url";
import client from "../../client";
import Image from "next/image";

const builder = imageUrlBuilder(client);

export default function Figure(props) {
  const getWidth = () => {
    return props.width ?? 600;
  };

  const getHeight = () => {
    if (props.height) {
      return props.height;
    } else {
      if (props.image.metadata?.dimensions.aspectRatio !== undefined) {
        return 600 / props.image.metadata.dimensions.aspectRatio;
      } else {
        return (600 / 16) * 9;
      }
    }
  };

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={props.class}
      width={getWidth()}
      height={getHeight()}
      src={builder.image(props.image).auto("format").width(getWidth()).url()}
      alt={props.alt}
      sizes="70vmin"
      srcSet={`
                          ${builder
                            .image(props.image)
                            .auto("format")
                            .width(480)
                            .url()} 480w,
                          ${builder
                            .image(props.image)
                            .auto("format")
                            .width(800)
                            .url()} 800w,
                          ${builder
                            .image(props.image)
                            .auto("format")
                            .width(1400)
                            .url()} 1400w,
                          ${builder
                            .image(props.image)
                            .auto("format")
                            .width(1800)
                            .url()} 1600w,
                          ${builder
                            .image(props.image)
                            .auto("format")
                            .width(2500)
                            .url()} 2000w,
                        `}
    />
  );
}
