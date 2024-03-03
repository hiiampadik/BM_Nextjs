'use client'
import React, {FunctionComponent, useContext} from 'react';
import styles from './index.module.scss';
import Link from 'next/link';
import {useRouter} from 'next/router';
import {CursorContext, CursorType} from '@/components/Cursor/Cursor';

const Language: FunctionComponent = () => {
    const router = useRouter();
    const languageButton = router.locale === "cs" ? "EN" : "CZ";
    const {setCursorType } = useContext(CursorContext);

    return (
        <Link
            href={router.asPath}
            locale={languageButton == "EN" ? "en" : "cs"}
            className={styles.languageContainer}
            onMouseEnter={() => setCursorType(CursorType.EYES)}
            onMouseLeave={() => setCursorType(CursorType.DEFAULT)}
        >
            {languageButton}
        </Link>
    );
};

export default Language;
