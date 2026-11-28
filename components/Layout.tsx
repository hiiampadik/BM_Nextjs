'use client'
import React, {FunctionComponent, PropsWithChildren, useState} from 'react';
import Head from "next/head";
import CustomStylesContext from '../components/CustomStyles';
import Navigation from '../components/Navigation';
import About from '../components/About';
import {useWorking} from '@/utils/useWorking';
import {usePathname} from 'next/navigation';
import {useRouter} from 'next/router';
import {isHomePath, localizePath, stripLocale, useLocale} from '@/utils/locale';


export const WEBSITE_NAME = 'Bronislav Musil'
export const WEBSITE_DESCRIPTION_CZ = "Bronislav Musil — grafický designér a front-end programátor usídlený v Praze. Člen Zkrat kolektivu."
export const WEBSITE_DESCRIPTION_EN = "Bronislav Musil — graphic designer and front-end programmer based in Prague. Member of Zkrat Collective."
export const WEBSITE_URL = 'https://www.bronislavmusil.com'

interface SeoImage {
    url: string,
    width: string,
    height: string,
}

interface LayoutProps {
    readonly title?: string
    readonly seoDescription?: {cs: string, en: string}
    readonly about?: any
    readonly images?: SeoImage[]
}

const Layout: FunctionComponent<PropsWithChildren<LayoutProps>> = (
    {children,
        about,
        title,
        images,
        seoDescription
    }) => {

    const router = useRouter();
    const locale = useLocale();
    const currentPath = router.asPath.split(/[?#]/)[0];

    const websiteDescription = locale === 'cs' ? WEBSITE_DESCRIPTION_CZ : WEBSITE_DESCRIPTION_EN
    const pageDescription = seoDescription?.[locale] ?? websiteDescription
    const pageTitle = title ? title + ` | ${WEBSITE_NAME}` : WEBSITE_NAME
    const currentUrl = WEBSITE_URL + currentPath;
    const fallbackImage: SeoImage = {url: `${WEBSITE_URL}/favicon/web-app-manifest-512x512.png`, width: '512', height: '512'}
    const allImages = images ? [...images] : [fallbackImage]


    const isProject = stripLocale(currentPath).startsWith('/projects/')

    const graph: object[] = [
        {
            "@type": "Person",
            "@id": WEBSITE_URL + "#person",
            "name": WEBSITE_NAME,
            "url": WEBSITE_URL,
            "sameAs": ["https://www.instagram.com/bronislav_musil"],
            "jobTitle": locale === 'cs' ? "Grafický designér a programátor" : "Graphic Designer and Programmer"
        },
        {
            "@type": "WebSite",
            "@id": WEBSITE_URL + "#website",
            "url": WEBSITE_URL,
            "name": WEBSITE_NAME,
            "publisher": {"@id": WEBSITE_URL + "#person"},
            "description": websiteDescription
        },
    ]

    if (isProject) {
        graph.push({
            "@type": "Article",
            "@id": currentUrl + "#article",
            "url": currentUrl,
            "name": pageTitle,
            "description": pageDescription,
            "image": allImages.map(img => img.url),
            "author": {"@id": WEBSITE_URL + "#person"}
        })
        graph.push({
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": locale === 'cs' ? "Domů" : "Home", "item": WEBSITE_URL + localizePath('/', locale)},
                {"@type": "ListItem", "position": 2, "name": title ?? ''}
            ]
        })
    }

    const jsonLd = {
        '@context': 'https://schema.org',
        "@graph": graph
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
        cs: localizePath(currentPath, 'cs'),
        en: localizePath(currentPath, 'en'),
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
                    content={pageDescription}
                />

                <meta name="robots" content="index, follow"/>
                <meta charSet="utf-8"/>
                <meta name="theme-color" content="#000000"/>

                <link rel="alternate" href={WEBSITE_URL + alternateUrls.cs} hrefLang="cs"/>
                <link rel="alternate" href={WEBSITE_URL + alternateUrls.en} hrefLang="en"/>
                <link rel="alternate" href={WEBSITE_URL} hrefLang="x-default"/>

                <link rel="canonical" href={currentUrl}/>

                <meta property="og:site_name" content="Bronislav Musil"/>
                <meta property="og:locale" content={locale}/>
                <meta property="og:title" content={pageTitle}/>
                <meta property="og:description" content={pageDescription}/>
                <meta property="og:type" content="website"/>
                <meta property="og:url" content={currentUrl}/>

                {allImages.map((img, i) => (
                    <React.Fragment key={i}>
                        <meta property="og:image" content={img.url}/>
                        <meta property="og:image:type" content="image/jpg"/>
                        <meta property="og:image:width" content={img.width}/>
                        <meta property="og:image:height" content={img.height}/>
                    </React.Fragment>
                ))}

                <meta name="twitter:card" content="summary_large_image"/>
                <meta name="twitter:title" content={pageTitle}/>
                <meta name="twitter:description" content={pageDescription}/>

                <meta name="twitter:image" content={allImages[0].url}/>
                <meta name="twitter:image:type" content="image/jpg"/>
                <meta name="twitter:image:width" content={allImages[0].width}/>
                <meta name="twitter:image:height" content={allImages[0].height}/>

                <link rel="icon" type="image/png" href="/favicon/favicon-96x96.png" sizes="96x96"/>
                <link rel="icon" type="image/svg+xml" href="/favicon/favicon.svg"/>
                <link rel="shortcut icon" href="/favicon/favicon.ico"/>
                <link rel="apple-touch-icon" sizes="180x180" href="/favicon/apple-touch-icon.png"/>
                <meta name="apple-mobile-web-app-title" content="Bronislav Musil"/>

                <meta name="seznam-wmt" content="17bwB0GVPoO8YQu3GuIwLrgEyQGFwwyK" />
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

                            {isHomePath(pathname) &&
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
