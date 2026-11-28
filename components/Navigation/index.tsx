'use client'
import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';
import Link from 'next/link';
import {useRouter} from 'next/router';
import {usePathname} from 'next/navigation';
import {classNames} from '@/utils/classNames';
import Image from 'next/image'
import {isHomePath, localizePath, stripLocale, useLocale} from '@/utils/locale';


interface NavigationProps {
    readonly handleShowAbout: () => void;
    readonly handleNameClick: () => void;
    readonly showAbout: boolean;
}

const Navigation: FunctionComponent<NavigationProps> = ({handleShowAbout, handleNameClick, showAbout}) => {
    const router = useRouter();
    const pathname =  usePathname()
    const locale = useLocale();
    const languageButton = locale === "cs" ? "EN" : "CZ";
    const languageHref = localizePath(router.asPath, locale === "cs" ? "en" : "cs");
    const homeHref = localizePath('/', locale);
    const backHref = stripLocale(pathname ?? '/').startsWith('/playground/') ? localizePath('/playground', locale) : homeHref;

    if (pathname === null) {
        return <></>
    }

    return (
       <>
           {isHomePath(pathname) ?
               <div className={styles.navigationContainer}>
                   <button onClick={() => handleShowAbout()} className={styles.aboutButton}>
                       {showAbout ? 'X' : 'Info'}
                   </button>

                   <Link href={homeHref}
                         className={styles.name}
                         onClick={handleNameClick}
                   >
                       Bronislav Musil
                   </Link>

                   <Link
                       href={languageHref}
                       className={styles.languageContainer}
                   >
                       {languageButton}
                   </Link>
               </div>
               :
               <>
                   <Link href={backHref} className={styles.back} >
                       <Image priority={true} src={`/back.svg`} alt={'s'} width="30" height="30" />
                   </Link>

                   <Link
                       href={languageHref}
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
