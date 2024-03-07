import styles from "../../styles/Project.module.scss";
import { useRouter } from "next/router";
import Link from "next/link";
import Layout from "../../components/Layout";
import client from "../../client";
import React, { useState, useEffect } from "react";
import ReactPlayer from 'react-player'
import cs from '@/components/Languages/cs';
import en from '@/components/Languages/en';
import BlockContent from '@/utils/sanity/BlockContent';
import {useFetchProject, useFetchProjects} from '@/utils/useSanityData';
import { useParams } from 'next/navigation'

export default function Project() {
  const params = useParams()

  const {data: props, loading: loadingProjects} = useFetchProject(params?.slug)

  const router = useRouter();
  const t = router.locale === "cs" ? cs : en;

  const getTagClass = (value) => {
    if (value !== undefined) {
      if (value.slice(0, 2) === "w/") {
        return 'colab'
      } else {
        value = value.replace(/[^a-zA-Z0-9]+/g, "");
        return value;
      }
    } else {
      return "";
    }
  };
  const getTag = (t, value) => {
    let result = t[value?.replace(/[^a-zA-Z0-9]+/g, "")];
    if (typeof result != "undefined") {
      return result;
    } else {
      return value;
    }
  };


  const getLocalText = (object) => {
    if (object !== null && object !== undefined) {
      if (router.locale === "cs") {
        return object.cs;
      } else {
        return object.en;
      }
    }
  };

  const getInfo = (title, value) => {
    if (value !== null && value !== undefined) {
      return (
        <>
          <h2>{title}</h2>
          <BlockContent blocks={value} noLanguage />
        </>
      );
    }
  };

  if (loadingProjects){
    return(
        <>Not YEt</>
    )
  }

  return (
    <Layout title={getLocalText(props.project?.title)}>
      <div className={styles.projectContainer}>
        <div className={styles.projectHeader}>
          <h1 className={styles.projectTitle}>
            {getLocalText(props.project?.title)}
          </h1>
          <div className={styles.projectTags}>
            {props.project?.myTags?.map((tag) => {
              return (
                <Link href={{ pathname: '/', query: { filter: tag.value } }}
                      key={tag.value}>
                    {getTag(t, tag?.value)}
                </Link>
              );
            })}
          </div>
          <p className={styles.projectYear}> {props.project?.date}</p>
        </div>
        <div className={styles.projectInfoContainer}>
          <div className={styles.projectInfo}>
            {getInfo(t.Client, props.project?.client)}
            {getInfo(t.Photographer, props.project?.photographer)}
            {getInfo(t.Collaboration, props.project?.collaboration)}
            {getInfo("Web", props.project?.web)}
          </div>
          <div className={styles.projectAbstract}>
            <BlockContent blocks={props.project?.text} />
          </div>
        </div>
        <div className={styles.projectBlock}>
          <div className={styles.projectVideos}>
            {props.project?.videos !== undefined && props.project.videos.length > 0 &&
                <>
                    {props.project?.videos.map((url) => {
                      return (
                          <ReactPlayer key={url} url={url} controls={true}/>
                      )
                    } )}
                </>
            }
          </div>
          <BlockContent blocks={props.project?.gallery} noLanguage />
        </div>
      </div>


    </Layout>
  );
}
