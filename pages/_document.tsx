import { Html, Head, Main, NextScript } from 'next/document'
import React from 'react';

export default function Document() {
    return (
        <Html>
            <Head>
                <link rel="preload" href="https://use.typekit.net/pjp5dtl.css"/>
                <link rel="stylesheet" href="https://use.typekit.net/pjp5dtl.css"/>
            </Head>
            <body>
            <Main/>
            <NextScript/>
            </body>
        </Html>
    )
}