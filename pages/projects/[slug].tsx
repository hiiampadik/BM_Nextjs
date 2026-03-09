import styles from "./index.module.scss";
import {useRouter} from "next/router";
import Layout from "../../components/Layout";
import React, {useEffect, useState} from "react";
import ReactPlayer from 'react-player'
import cs from '../../components/Languages/cs';
import en from '../../components/Languages/en';
import BlockContent from '../../utils/sanity/BlockContent';
import Tag from '../../components/Filter/Tag';
import {classNames} from "@/utils/classNames";
import {InstagramEmbed} from 'react-social-media-embed';
import GallerySwiper from '@/utils/sanity/GallerySwiper';
import imageUrlBuilder from '@sanity/image-url';
import client, {sanityFetch} from '@/client';
import {GetStaticPropsContext} from 'next';
import {QUERY_PROJECT, QUERY_PROJECTS_SLUGS} from '@/sanity/queries';
import {Project as ProjectClass} from '@/components/Projects/Project';
import {getImageDimensions} from '@sanity/asset-utils';

export default function Project({pageProps}: any) {
  const project = pageProps.project as ProjectClass

  const [activeTab, setActiveTab] = useState<0 | 1 | 2>(0);

  const [hasVideo, setHasVideo] = useState(project?.videos?.length > 0)
  const [hasInstagram, setHasInstagram] = useState(project?.instagram?.length > 0)

  useEffect(() => {
    setHasVideo(project?.videos?.length > 0)
    setHasInstagram(project?.instagram?.length > 0)
    setActiveTab(0)
  }, [project]);

  const router = useRouter();
  const t = router.locale === "cs" ? cs : en;

  const localize = (text: { cs: string, en: string } | undefined) => {
    if (!text) {
      return ''
    }
    return router.locale === "cs" ? text.cs : text.en
  };

  const getInfo = (title: string, value: any[] | undefined) => {
    if (value) {
      return (
          <div className={styles.info}>
            <h2>{title}</h2>
            <BlockContent blocks={value} noLanguage/>
          </div>
      );
    }
  };

  const getValue = (value: string) => {
    // @ts-ignore
    let result = t[value.replace(/[^a-zA-Z0-9]+/g, "")];
    if (result !== undefined) {
      return result;
    }
    return ''
  };

  const builder = imageUrlBuilder(client);

  const seoImage = (asset: any) => {
    const dimensions = getImageDimensions(asset)
    return {
      url: builder.image(asset).auto("format").width(800).quality(60).url(),
      width: dimensions.width.toString(),
      height: dimensions.height.toString(),
    }
  }

  return (
      <Layout
          title={localize(project.title)}
          seoDescription={project.seoDescription}
          images={project.galleryArray?.slice(0, 5).map(img => seoImage(img.asset))}
      >
        {project &&
            <>
              <section className={styles.projectContent}>
                <div className={styles.projectTitleContainer}>
                  <h1>{localize(project.title)}</h1>
                </div>

                <div className={styles.projectTags}>
                  {project.myTags?.map((tag) => (
                          <Tag key={tag.value}
                               value={getValue(tag.value)}
                               href={{pathname: '/', query: {filter: tag.value}}}
                          />
                      )
                  )}
                </div>

                {(project.client || project.photographer || project.collaboration || project.web) &&
                    <div className={styles.projectInfoContainer}>
                      {getInfo(t.Client, project.client)}
                      {getInfo(t.Photographer, project.photographer)}
                      {getInfo(t.Collaboration, project.collaboration)}
                      {getInfo("Web", project.web)}
                    </div>
                }

                <div className={styles.projectText}>
                  <BlockContent blocks={project.text}/>
                </div>
              </section>
              <section className={styles.projectGallery}>
                {(hasVideo || hasInstagram) &&
                    <div className={styles.projectGalleryTabs}>
                      <button className={classNames([styles.images, activeTab === 0 && styles.selected])}
                              onClick={() => {
                                if (activeTab !== 0) {
                                  setActiveTab(0)
                                } else if (hasVideo && !hasInstagram) {
                                  setActiveTab(1)
                                } else if (!hasVideo && hasInstagram) {
                                  setActiveTab(2)
                                }
                              }}
                      >
                        {t.gallery} ({project.galleryArray?.length})
                      </button>
                      {hasVideo &&
                          <button className={classNames([styles.videos, activeTab === 1 && styles.selected])}
                                  onClick={() => {
                                    if (activeTab !== 1) {
                                      setActiveTab(1)
                                    } else if (hasVideo && !hasInstagram) {
                                      setActiveTab(0)
                                    }
                                  }}
                          >
                            Video ({project?.videos?.length})
                          </button>
                      }
                      {hasInstagram &&
                          <button className={classNames([styles.videos, activeTab === 2 && styles.selected])}
                                  onClick={() => {
                                    if (activeTab !== 2) {
                                      setActiveTab(2)
                                    } else if (!hasVideo && hasInstagram) {
                                      setActiveTab(0)
                                    }
                                  }}
                          >
                            Instagram ({project?.instagram?.length})
                          </button>
                      }
                    </div>
                }

                <div className={classNames([
                  styles.galleryContainer,
                  (hasVideo || hasInstagram) && styles.hasTabs,
                  (activeTab === 1 || activeTab === 2) && styles.overflowScroll
                ])}>
                  {activeTab === 0 &&
                      <>
                        {project.galleryArray !== undefined &&
                            <GallerySwiper images={project.galleryArray}/>
                        }
                      </>
                  }

                  {activeTab === 1 &&
                      <div className={styles.projectVideos}>
                        {project.videos?.map((url: any) => (
                            <ReactPlayer key={url} url={url} controls={true}/>
                        ))}
                      </div>
                  }

                  {activeTab === 2 &&
                      <div className={styles.projectIG}>
                        {project.instagram?.map((url: any, index: number) => (
                            <div key={index}>
                              <InstagramEmbed url={url} width={400}/>
                            </div>
                        ))}
                      </div>
                  }
                </div>
              </section>
            </>
        }
      </Layout>
  )
}


export async function getStaticPaths() {
  const slugs = await sanityFetch({query: QUERY_PROJECTS_SLUGS});
  const locales = ['cs', 'en'];
  const paths = slugs.flatMap((slug: string) =>
      locales.map((locale) => ({
        params: { slug },
        locale,
      }))
  );
  return {
    paths,
    fallback: 'blocking',
  };
}

export async function getStaticProps(context: GetStaticPropsContext) {
  const { slug } = context.params as { slug: string };
  const {project} = await sanityFetch({query: QUERY_PROJECT, params: { slug }, tags: [`project-${slug}`]});

  return {
    props: {
        project,
    },
    revalidate: 259200,
  };
}
