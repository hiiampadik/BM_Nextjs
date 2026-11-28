'use client'
import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';
import Link from 'next/link';
import {useRouter} from 'next/router';
import {usePathname} from 'next/navigation';
import {classNames} from '@/utils/classNames';
import Image from 'next/image'


interface NavigationProps {
    readonly handleShowAbout: () => void;
    readonly handleNameClick: () => void;
    readonly showAbout: boolean;
}

const Navigation: FunctionComponent<NavigationProps> = ({handleShowAbout, handleNameClick, showAbout}) => {
    const router = useRouter();
    const pathname =  usePathname()
    const languageButton = router.locale === "cs" ? "EN" : "CZ";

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
                   <Link href={pathname.startsWith('/playground/') ? '/playground' : '/'} className={styles.back} >
                       <Image priority={true} src={`/back.svg`} alt={'s'} width="30" height="30" />
                   </Link>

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
