import styles from "./index.module.scss";
import { useRouter } from "next/router";
import Link from "next/link";
import Layout from "../../components/Layout";
import React  from "react";
import ReactPlayer from 'react-player'
import cs from '@/components/Languages/cs';
import en from '@/components/Languages/en';
import BlockContent from '@/utils/sanity/BlockContent';
import {useFetchProject, useFetchProjects} from '@/utils/useSanityData';
import { useParams } from 'next/navigation'
import Tag from '@/components/Filter/Tag';

export default function Project() {
  const params = useParams()


  const {data: project, loading} = useFetchProject(params?.slug as string)

  const router = useRouter();
  const t = router.locale === "cs" ? cs : en;

  const localize = (text: {cs: string, en: string}) => {
    return router.locale === "cs" ? text.cs : text.en
  };

  const getInfo = (title: string, value: any[]) => {
    if (value !== null && value !== undefined) {
      return (
        <>
          <h2>{title}</h2>
          <BlockContent blocks={value} noLanguage />
        </>
      );
    }
  };

  if (!project){
    return
  }

  return (
      <Layout title={localize(project.title)}>
        <div className={styles.projectContainer}>
          <div className={styles.projectContent}>
            <div className={styles.projectTitleContainer}>
              <h1>{localize(project.title)}</h1>
              <p>
                <BlockContent blocks={project.text} />
              </p>
            </div>


            {getInfo(t.Client, project.client)}
            {getInfo(t.Photographer, project.photographer)}
            {getInfo(t.Collaboration, project.collaboration)}
            {getInfo("Web", project.web)}


            <div className={styles.projectTags}>
              {project.myTags?.map((tag) => {
                return (
                    <Tag key={tag.value}
                         value={tag.value}
                         href={{ pathname: '/', query: { filter: tag.value } }}
                    />
                );
              })}
            </div>
          </div>
          <div className={styles.projectBlock}>
            <div className={styles.projectVideos}>
              {project.videos !== undefined && project.videos.length > 0 &&
                  <>
                    {project.videos.map((url) => {
                      return (
                          <ReactPlayer key={url} url={url} controls={true}/>
                      )
                    } )}
                  </>
              }
            </div>
            <BlockContent blocks={project.gallery} noLanguage />
          </div>
        </div>
      </Layout>
  )
}
