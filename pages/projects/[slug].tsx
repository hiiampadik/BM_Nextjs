import styles from "./index.module.scss";
import {useRouter} from "next/router";
import Layout from "../../components/Layout";
import React, {useEffect, useState} from "react";
import ReactPlayer from 'react-player'
import cs from '../../components/Languages/cs';
import en from '../../components/Languages/en';
import BlockContent from '../../utils/sanity/BlockContent';
import {useFetchProject, useFetchProjects} from '@/utils/useSanityData';
import {useParams} from 'next/navigation'
import Tag from '../../components/Filter/Tag';
import {classNames} from "@/utils/classNames";
import {InstagramEmbed} from 'react-social-media-embed';
import GallerySwiper from '@/utils/sanity/GallerySwiper';
import imageUrlBuilder from '@sanity/image-url';
import client from '@/client';

const builder = imageUrlBuilder(client);

export default function Project() {
  const params = useParams()

  const {data: projects} = useFetchProjects()
  const {data: project} = useFetchProject(params?.slug as string)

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

  const localize = (text: {cs: string, en: string} | undefined) => {
    if (!text){
      return ''
    }
    return router.locale === "cs" ? text.cs : text.en
  };

  const getInfo = (title: string, value: any[] | undefined) => {
    if (value) {
      return (
        <div className={styles.info}>
          <h2>{title}</h2>
          <BlockContent blocks={value} noLanguage />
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

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Project',
    name: localize(project?.title),
    image: project ? builder.image(project.cover) : undefined,
  }

  return (
      <Layout loading={!project || !projects} title={localize(project?.title)}>
        {project &&
            <>
              <section className={styles.projectContent}>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}}
                />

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
                            <GallerySwiper images={project.galleryArray} />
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

Project.getInitialProps = () => {
  return { key: Number(new Date()) }
}

