import React, {FunctionComponent} from 'react';
import styles from './index.module.scss'

interface ProjectsProps {

}

const Projects: FunctionComponent<ProjectsProps> = () => {

    return (
        <div className={styles.projectsContainer}>
            Projects
        </div>
    );
};

export default Projects;
