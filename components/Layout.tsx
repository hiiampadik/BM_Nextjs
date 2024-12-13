'use client'
import React, {FunctionComponent, PropsWithChildren, useState} from 'react';
import Head from "next/head";
import CustomStylesContext from '../components/CustomStyles';
import Navigation from '../components/Navigation';
import About from '../components/About';
import {useFetchAbout} from '@/utils/useSanityData';
import Loading from '../components/Loading';
import {useWorking} from '@/utils/useWorking';
import {usePathname} from 'next/navigation';
import {useRouter} from 'next/router';


interface LayoutProps {
    readonly title?: string
    readonly loading?: boolean;
}

const Layout: FunctionComponent<PropsWithChildren<LayoutProps>> = (
    {children,
        title = 'Bronislav Musil',
        loading = false
    }) => {

    const {data: about} = useFetchAbout()

    const [showAboutContainer, setShowAboutContainer] = useState(false)

    const pathname = usePathname()
    const router = useRouter();  // Get current locale from router
    const getLocale = () => {
        switch (router.locale) {
            case 'en':
                return 'en_US';  // English locale
            case 'cs':
                return 'cs_CZ';  // Czech locale
            default:
                return 'en_US';  // Default to English
        }
    };

    const currentUrl = `bronislavmusil.com${router.asPath}`;

    const {
        loading : loadingTime,
        time,
        working,
        nextWorkingDay,
        dayOfWeek
    } = useWorking()

    return (
        <>
            <Head>
                <title>{title}</title>
                <meta name="viewport" content="width=device-width, initial-scale=1"/>
                <meta
                    name="keywords"
                    content="Bronislav Musil, Bronislav, Musil, Graphic, Grafický, Design, Graphic Design, Grafický Design, Programování, Programming, Creative, Designer, Graphic Designer, Brno, Grafický Designér, Programátor, Programmer, UMPRUM, Zkrat Kolektiv, Zkrat, Zkrat Col., Zkrat Collective, Zkrat.PDF, Zkrat PDF, Portfolio"
                />
                <meta
                    name="description"
                    content="Graphic Designer and Programmer based in Prague, Czech Republic"
                />

                <meta name="robots" content="index, follow"/>
                <meta charSet="utf-8"/>

                <meta property="og:site_name" content="Bronislav Musil"/>
                <meta property="og:locale" content={getLocale()}/>
                <meta property="og:title" content={title ?? "Bronislav Musil"}/>
                <meta property="og:description"
                      content="Bronislav Musil's Portfolio. Graphic Designer and Programmer based in Prague, Czech Republic"/>
                <meta property="og:type" content="website"/>
                <meta property="og:url" content={currentUrl}/>

                <meta property="og:image" content='/OG_Image.png'/>
                <meta property="og:image:type" content="image/png"/>
                <meta property="og:image:width" content="946"/>
                <meta property="og:image:height" content="950"/>

                <meta name="twitter:card" content="summary_large_image"/>
                <meta name="twitter:title" content={title ?? "Bronislav Musil"}/>
                <meta name="twitter:description"
                      content="Bronislav Musil's Portfolio. Graphic Designer and Programmer based in Prague, Czech Republic"/>

                <meta name="twitter:image" content='/OG_Image.png'/>
                <meta name="twitter:image:type" content="image/png"/>
                <meta name="twitter:image:width" content="946"/>
                <meta name="twitter:image:height" content="950"/>

                <link rel="icon" type="image/png" href="/favicon/favicon-96x96.png" sizes="96x96"/>
                <link rel="icon" type="image/svg+xml" href="/favicon/favicon.svg"/>
                <link rel="shortcut icon" href="/favicon/favicon.ico"/>
                <link rel="apple-touch-icon" sizes="180x180" href="/favicon/apple-touch-icon.png"/>
                <meta name="apple-mobile-web-app-title" content="Bronislav Musil"/>
            </Head>
            <CustomStylesContext working={working}>
                <main>
                    <div>
                        {(loadingTime || loading) &&
                            <Loading/>
                        }

                        <>
                            <Navigation
                                handleShowAbout={() => setShowAboutContainer(e => !e)}
                                handleNameClick={() => setShowAboutContainer(false)}
                                showAbout={showAboutContainer}/>

                            {pathname !== null && pathname === '/' &&
                                <About
                                    data={about}
                                    showAboutContainer={showAboutContainer}
                                    time={time}
                                    working={working}
                                    nextWorkingDay={nextWorkingDay}
                                    dayOfWeek={dayOfWeek}
                                />
                            }
                            {children}
                        </>

                    </div>
                </main>
            </CustomStylesContext>
        </>
    );
};

export default Layout
