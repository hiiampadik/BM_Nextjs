'use client'
import React, {FunctionComponent, useContext} from 'react';
import styles from './index.module.scss'
import Link from 'next/link';
import Figure from '@/utils/sanity/Figure';
import {CursorContext, CursorSVG} from '@/components/CustomStyles';
import {useRouter} from 'next/router';
import Tag from '@/components/Filter/Tag';

interface ProjectsProps {
    readonly projects: any[];
}

const Projects: FunctionComponent<ProjectsProps> = ({projects}) => {
    const router = useRouter();
    const {setCursorType } = useContext(CursorContext);

    return (
        <div className={styles.projectsContainer}>
            {projects.map((project, index) => {
                const slug = project._id ? project.slug?.current : "";
                return (
                    <div key={index} className={styles.projectsContainerItem}>
                        <Link href="/projects/[slug]" as={`/projects/${slug}`}
                             onMouseEnter={() => setCursorType(CursorSVG.EYES)}
                             onMouseLeave={() => setCursorType(undefined)}
                              className={styles.projectItem}
                        >
                           <div className={styles.projectHeader}>
                               <h1>
                                   {router.locale === "cs" ?
                                       project.title.cs
                                       : project.title.en
                                   }
                               </h1>
                           </div>
                           <div className={styles.projectCover}>
                               <Figure
                                   image={project.cover}
                                   alt={project.title.en.concat(" – Project Cover Image")}
                               />
                           </div>
                        </Link>
                        <div className={styles.projectTags}>
                            {project.myTags.map((tag: {value: string, count: number}) => {
                                return (
                                    <Link key={tag.value}
                                          href={{ pathname: '/', query: { filter: tag.value } }}>
                                        <Tag value={tag.value} />
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )
            })}
        </div>
    );
};

export default Projects;