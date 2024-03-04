import '../styles/globals.scss'
import React, {FunctionComponent, PropsWithChildren} from 'react';
import Head from "next/head";
import CustomStylesContext from '@/components/CustomStyles';

interface LayoutProps {
    readonly title?: string
}

const Layout: FunctionComponent<PropsWithChildren<LayoutProps>> = (
    {children,
        title = 'Bronislav Musil'
    }) => {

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
                <link rel="stylesheet" href="https://use.typekit.net/pjp5dtl.css" />
            </Head>
            <CustomStylesContext >
                <main>{children}</main>
            </CustomStylesContext>
        </>
    );
}

export default Layout
