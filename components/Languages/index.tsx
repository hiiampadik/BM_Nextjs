'use client'
import React, {FunctionComponent} from 'react';
import styles from './index.module.scss';
import Link from 'next/link';
import {useRouter} from 'next/router';

const Language: FunctionComponent = () => {
    const router = useRouter();
    const languageButton = router.locale === "cs" ? "EN" : "CZ";

    return (
        <Link
            href={router.asPath}
            locale={languageButton == "EN" ? "en" : "cs"}
            className={styles.languageContainer}
        >
            {languageButton}
        </Link>
    );
};

export default Language;
