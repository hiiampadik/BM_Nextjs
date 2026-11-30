'use client'
import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';
import Link from 'next/link';
import {useRouter} from 'next/router';
import {usePathname} from 'next/navigation';
import {classNames} from '@/utils/classNames';
import {isHomePath, localizePath, stripLocale, useLocale, useTranslations} from '@/utils/locale';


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
               // The playground sketch detail renders them in its side panel, so they scroll with it
               !stripLocale(pathname).startsWith('/playground/') && <PageLinks/>
           }
       </>
    );
};

interface PageLinksProps {
    /** Placed at the top of the playground sketch side panel instead of fixed to the window */
    readonly inPanel?: boolean;
}

/** Back and language buttons of the pages other than the homepage */
export const PageLinks: FunctionComponent<PageLinksProps> = ({inPanel = false}) => {
    const router = useRouter();
    const pathname = usePathname();
    const locale = useLocale();
    const t = useTranslations();
    const languageButton = locale === "cs" ? "EN" : "CZ";
    const languageHref = localizePath(router.asPath, locale === "cs" ? "en" : "cs");
    const strippedPath = stripLocale(pathname ?? '/');
    const backHref = strippedPath.startsWith('/playground/') ? localizePath('/playground', locale) : localizePath('/', locale);
    // The playground overview has no left panel, so the language switch sits at the page edge like on the homepage
    const isFullWidthPage = strippedPath === '/playground';

    return (
        <>
            <Link href={backHref} className={classNames([styles.back, inPanel && styles.backInPanel])}>
                <span className={styles.backArrow} aria-hidden={true}>←</span> {t.Back}
            </Link>

            <Link
                href={languageHref}
                className={inPanel
                    ? classNames([styles.languageContainer, styles.languageContainerInPanel])
                    : classNames([styles.languageContainer, styles.languageContainerProject, isFullWidthPage && styles.languageContainerFullWidth])}
            >
                {languageButton}
            </Link>
        </>
    );
};

export default Navigation;
