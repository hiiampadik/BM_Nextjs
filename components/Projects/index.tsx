'use client'
import React, {FunctionComponent, useState} from 'react';
import styles from './index.module.scss'
import client from '@/client';

interface ProjectsProps {
    readonly projects: any[];
}

const Projects: FunctionComponent<ProjectsProps> = ({projects}) => {


    return (
        <div className={styles.projectsContainer}>
            {projects.map((project, index) => (
                <div key={index} className={styles.projectsContainerItem}>{project?.title.cs}</div>
            ))}
        </div>
    );
};

export default Projects;