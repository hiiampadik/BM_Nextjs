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
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <meta
                  name="keywords"
                  content="Bronislav Musil, Bronislav, Musil, Graphic, Grafický, Design, Graphic Design, Grafický Design, Programování, Programming, Creative, Designer, Graphic Designer, Brno, Grafický Designér, Programátor, Programmer, UMPRUM, Zkrat Kolektiv, Zkrat, Zkrat Col., Zkrat Collective, Zkrat.PDF, Zkrat PDF, Portfolio"
                />
                <meta
                  name="description"
                  content="Bronislav Musil's Portfolio. Graphic Designer and Programmer based in Prague, Czech Republic"
                />
            </Head>
            <CustomStylesContext working={working}>
                <main>
                    <div>
                        {(loadingTime || loading) &&
                            <Loading />
                        }

                        <>
                            <Navigation
                                handleShowAbout={() => setShowAboutContainer(e => !e)}
                                handleNameClick={() => setShowAboutContainer(false)}
                                showAbout={showAboutContainer} />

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
