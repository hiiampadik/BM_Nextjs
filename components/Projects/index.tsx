'use client'
import React, {FunctionComponent, useState} from 'react';
import styles from './index.module.scss'
import client from '@/client';

interface ProjectsProps {
    readonly projects?: any[];
}

const Projects: FunctionComponent<ProjectsProps> = () => {
    const [projects, setProjects] = useState<any[] | undefined>()

    client.fetch(`*[_type == "projects"]  | order(order asc)`, undefined).then(setProjects)

    return (
        <div className={styles.projectsContainer}>
            {projects?.map((project, index) => (
                <div key={index}>{project?.title.cs}</div>
            ))}
        </div>
    );
};

export default Projects;