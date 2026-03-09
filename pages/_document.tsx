import { Html, Head, Main, NextScript } from 'next/document'
import React from 'react';

export default function Document() {
    return (
        <Html>
            <Head>
                <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous"/>
                <link rel="stylesheet" href="https://use.typekit.net/pjp5dtl.css"/>
                <link rel="dns-prefetch" href="https://www.googletagmanager.com"/>
            </Head>
            <body>
            <Main/>
            <NextScript/>
            </body>
        </Html>
    )
}