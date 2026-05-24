import { Html, Head, Main, NextScript } from 'next/document'
import React from 'react';

export default function Document() {
    return (
        <Html>
            <Head>
                <link rel="dns-prefetch" href="https://www.googletagmanager.com"/>
            </Head>
            <body>
            <Main/>
            <NextScript/>
            </body>
        </Html>
    )
}