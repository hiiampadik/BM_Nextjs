'use client'
import React, {FunctionComponent, PropsWithChildren, useState} from 'react';
import Head from "next/head";
import CustomStylesContext from '../components/CustomStyles';
import Navigation from '../components/Navigation';
import About from '../components/About';
import {useFetchAbout} from '@/utils/useSanityData';
import {useWorking} from '@/utils/useWorking';
import {usePathname} from 'next/navigation';
import {useRouter} from 'next/router';
import {ImageUrlBuilder} from '@sanity/image-url/lib/types/builder';


export const WEBSITE_NAME = 'Bronislav Musil'
export const WEBSITE_DESCRIPTION_CZ = "Grafický designér a programátor usídlený v Praze"
export const WEBSITE_DESCRIPTION_EN = "Graphic Designer and Programmer based in Prague, Czech Republic"
export const WEBSITE_URL = 'https://www.bronislavmusil.com'

interface LayoutProps {
    readonly title?: string
    readonly seoDescription?: {cs: string, en: string}
    readonly image?: {
        url: string,
        width: string,
        height: string,
    }
}

const Layout: FunctionComponent<PropsWithChildren<LayoutProps>> = (
    {children,
        title,
        image,
        seoDescription
    }) => {

    const {data: about} = useFetchAbout()
    const router = useRouter();  // Get current locale from router

    const websiteDescription = router.locale === 'cs' ? WEBSITE_DESCRIPTION_CZ : WEBSITE_DESCRIPTION_EN
    const pageDescription = seoDescription?.[router.locale === 'cs' ? 'cs' : 'en'] ?? websiteDescription
    const pageTitle = title ? title + ` | ${WEBSITE_NAME}` : WEBSITE_NAME
    const currentUrl = WEBSITE_URL + router.asPath;
    const pageImage = image?.url ?? `${WEBSITE_URL}/favicon/web-app-manifest-512x512.png`
    const pageImageWidth = image?.width ?? '512'
    const pageImageHeight = image?.height ?? '512'


    const jsonLd = {
        '@context': 'https://schema.org',
        "@graph":[
            {
                "@type":"Organization",
                "@id": WEBSITE_URL + "#organization",
                "name":WEBSITE_NAME,
                "url": WEBSITE_URL,
                "sameAs":["https://www.facebook.com/3pluskk","https://www.instagram.com/3pluskk"]
            },
            {
                "@type":"WebSite",
                "@id": WEBSITE_URL + "#website",
                "url":WEBSITE_URL,
                "name":WEBSITE_NAME,
                "publisher":{"@id": WEBSITE_URL + "#organization"},
                'description': websiteDescription
            },
            {
                '@type': router.asPath === '/' ? 'WebPage' : 'Article',
                "@id": currentUrl + "#website",
                "url": currentUrl,
                'name': pageTitle,
                'description': pageDescription,
                'inLanguage': router.locale,
                'primaryImageOfPage': {
                    '@type': 'ImageObject',
                    'url': pageImage,
                    'width': pageImageWidth,
                    'height': pageImageHeight
                }
            }
        ]
    }

    const [showAboutContainer, setShowAboutContainer] = useState(false)

    const pathname = usePathname()

    const {
        time,
        working,
        nextWorkingDay,
        dayOfWeek
    } = useWorking()

    const alternateUrls = {
        cs: router.asPath.replace(/^\/en/, '') || '/',
        en: '/en' + (router.asPath.replace(/^\/en/, '') || '/'),
    }


    return (
        <>
            <Head>
                <title>{pageTitle}</title>
                <meta name="viewport" content="width=device-width, initial-scale=1"/>
                <meta
                    name="keywords"
                    content="Bronislav Musil, Bronislav, Musil, Graphic, Grafický, Design, Graphic Design, Grafický Design, Programování, Programming, Creative, Designer, Graphic Designer, Brno, Grafický Designér, Programátor, Programmer, UMPRUM, Zkrat Kolektiv, Zkrat, Zkrat Col., Zkrat Collective, Zkrat.PDF, Zkrat PDF, Portfolio"
                />
                <meta
                    name="description"
                    content={websiteDescription}
                />

                <meta name="robots" content="index, follow"/>
                <meta charSet="utf-8"/>
                <meta name="theme-color" content="#000000"/>

                <link rel="alternate" href={WEBSITE_URL + alternateUrls.cs} hrefLang="cs"/>
                <link rel="alternate" href={WEBSITE_URL + alternateUrls.en} hrefLang="en"/>
                <link rel="alternate" href={WEBSITE_URL} hrefLang="x-default"/>

                <link rel="canonical" href={currentUrl}/>

                <meta property="og:site_name" content="Bronislav Musil"/>
                <meta property="og:locale" content={router.locale}/>
                <meta property="og:title" content={pageTitle}/>
                <meta property="og:description" content={pageDescription}/>
                <meta property="og:type" content="website"/>
                <meta property="og:url" content={currentUrl}/>

                <meta property="og:image" content={pageImage}/>
                <meta property="og:image:type" content="image/jpg"/>
                <meta property="og:image:width" content={pageImageWidth}/>
                <meta property="og:image:height" content={pageImageHeight}/>

                <meta name="twitter:card" content="summary_large_image"/>
                <meta name="twitter:title" content={pageTitle}/>
                <meta name="twitter:description" content={pageDescription}/>

                <meta name="twitter:image" content={pageImage}/>
                <meta name="twitter:image:type" content="image/jpg"/>
                <meta name="twitter:image:width" content={pageImageWidth}/>
                <meta name="twitter:image:height" content={pageImageHeight}/>

                <link rel="icon" type="image/png" href="/favicon/favicon-96x96.png" sizes="96x96"/>
                <link rel="icon" type="image/svg+xml" href="/favicon/favicon.svg"/>
                <link rel="shortcut icon" href="/favicon/favicon.ico"/>
                <link rel="apple-touch-icon" sizes="180x180" href="/favicon/apple-touch-icon.png"/>
                <meta name="apple-mobile-web-app-title" content="Bronislav Musil"/>
            </Head>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}}
            />
            <CustomStylesContext working={working}>
                <main>
                    <div>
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
