'use client'
import React, {FunctionComponent, PropsWithChildren, useState} from 'react';
import Head from "next/head";
import CustomStylesContext from '../components/CustomStyles';
import Navigation from '../components/Navigation';
import About from '../components/About';
import {useFetchAbout} from '../utils/useSanityData';
import Loading from '../components/Loading';
import { motion } from "framer-motion"
import {inDevEnvironment} from '@/utils/env';
import {useWorking} from '@/utils/useWorking';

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

    const {
        loading : loadingAbout,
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
                  content="Bronislav Musil's Portfolio. Graphic Designer and Programmer based in Brno, Czech Republic"
                />
            </Head>
            <CustomStylesContext >
                    <main>
                        {!loadingAbout &&
                            <>
                                {inDevEnvironment ?
                                    <div>
                                        <Navigation
                                            handleShowAbout={() => setShowAboutContainer(e => !e)}
                                            handleNameClick={() => setShowAboutContainer(false)}
                                            showAbout={showAboutContainer} />

                                        <About
                                            data={about}
                                            showAboutContainer={showAboutContainer}
                                            time={time!}
                                            working={working!}
                                            nextWorkingDay={nextWorkingDay!}
                                            dayOfWeek={dayOfWeek!}
                                        />
                                        {children}
                                    </div>
                                    :
                                    <>
                                        {loading || about === null ?
                                            <Loading />
                                            :
                                            <div>
                                                <Navigation
                                                    handleShowAbout={() => setShowAboutContainer(e => !e)}
                                                    handleNameClick={() => setShowAboutContainer(false)}
                                                    showAbout={showAboutContainer} />

                                                <About
                                                    data={about}
                                                    showAboutContainer={showAboutContainer}
                                                    time={time!}
                                                    working={working!}
                                                    nextWorkingDay={nextWorkingDay!}
                                                    dayOfWeek={dayOfWeek!}
                                                />
                                                {children}
                                            </div>
                                        }
                                    </>
                                }
                            </>
                        }
                    </main>
            </CustomStylesContext>
        </>
    );
};

export default Layout
