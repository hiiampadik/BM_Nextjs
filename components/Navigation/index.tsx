'use client'
import React, {FunctionComponent, useContext, useEffect, useState} from 'react';
import styles from './index.module.scss';
import Link from 'next/link';
import {useRouter} from 'next/router';
import {useParams, usePathname} from 'next/navigation';
import {classNames} from '@/utils/classNames';
import {Project as ProjectType} from '../../components/Projects/Project';
import {useFetchProject, useFetchProjects} from '@/utils/useSanityData';
import Image from 'next/image'
import {CursorContext, CursorSVG} from '@/components/CustomStyles';


interface NavigationProps {
    readonly handleShowAbout: () => void;
    readonly handleNameClick: () => void;
    readonly showAbout: boolean;
}

const Navigation: FunctionComponent<NavigationProps> = ({handleShowAbout, handleNameClick, showAbout}) => {
    const router = useRouter();
    const pathname =  usePathname()
    const params = useParams()
    const {data: projects} = useFetchProjects()
    const {data: project} = useFetchProject(params?.slug as string)
    const {setCursorType } = useContext(CursorContext);
    const languageButton = router.locale === "cs" ? "EN" : "CZ";

    const [nextProject, setNextProject] = useState<ProjectType | undefined>(undefined);

    useEffect(() => {
        if (projects && project) {
            for (let i = 0; i < projects.length; i++) {
                if (projects[i]._id === project._id) {
                    if (i < projects.length - 1) {
                        setNextProject(projects[i + 1]);
                    } else {
                        setNextProject(projects[0]);
                    }
                }
            }
        }
    }, [projects, project]);

    if (pathname === null) {
        return <></>
    }

    return (
       <>
           {pathname === '/' ?
               <div className={styles.navigationContainer}>
                   <button onClick={() => handleShowAbout()} className={styles.aboutButton}>
                       {showAbout ? 'X' : 'Info'}
                   </button>

                   <Link href="/"
                         className={styles.name}
                         onClick={handleNameClick}
                   >
                       Bronislav Musil
                   </Link>

                   <Link
                       href={router.asPath}
                       locale={languageButton == "EN" ? "en" : "cs"}
                       className={styles.languageContainer}
                   >
                       {languageButton}
                   </Link>
               </div>
               :
               <>
                   <Link href="/" className={styles.back} >
                       <Image priority={true} src={`/back.svg`} alt={'s'} width="30" height="30" />
                   </Link>

                   {nextProject && <Link  href="/projects/[slug]"
                                          as={`/projects/${nextProject.slug.current}`}
                                          className={styles.forw}
                                          onMouseEnter={() => setCursorType(CursorSVG.EYES)}
                                          onMouseLeave={() => setCursorType(undefined)}
                   >
                        <Image priority={true} src={`/back.svg`} alt={'s'} width="30" height="30" />
                   </Link> }

                   <Link
                       href={router.asPath}
                       locale={languageButton == "EN" ? "en" : "cs"}
                       className={classNames([styles.languageContainer, styles.languageContainerProject])}
                   >
                       {languageButton}
                   </Link>
               </>
           }
       </>
    );
};

export default Navigation;
