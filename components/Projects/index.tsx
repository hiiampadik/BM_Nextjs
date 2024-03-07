'use client'
import React, {FunctionComponent, useContext} from 'react';
import styles from './index.module.scss'
import Link from 'next/link';
import Figure from '@/utils/sanity/Figure';
import {CursorContext, CursorSVG} from '@/components/CustomStyles';
import {useRouter} from 'next/router';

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
                   <Link href="/projects/[slug]" as={`/projects/${slug}`}
                         onMouseEnter={() => setCursorType(CursorSVG.EYES)}
                         onMouseLeave={() => setCursorType(undefined)}
                         key={index}
                         className={styles.projectsContainerItem}
                   >
                       <h1>
                           {router.locale === "cs" ?
                               project.title.cs
                               : project.title.en
                           }
                       </h1>
                       <div className={styles.projectCover}>
                           <Figure
                               image={project.cover}
                               alt={project.title.en.concat(" – Project Cover Image")}
                           />
                       </div>
                   </Link>
                )
            })}
        </div>
    );
};

export default Projects;