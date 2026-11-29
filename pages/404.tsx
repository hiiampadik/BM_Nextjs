'use client'
import Link from 'next/link';
import {useRouter} from 'next/router';
import {useEffect, useState} from 'react';
import {getLocaleFromPath, localizePath} from '@/utils/locale';

// Built-in i18n used to accept Czech under /cs too; old links now land here.
const LEGACY_CS_PREFIX = /^\/cs(?=\/|$)/;

export default function NotFound() {
    const router = useRouter();
    const [isRedirecting, setIsRedirecting] = useState(true)

    // A single 404.html serves every missing URL, so the language comes from the browser URL.
    const [isCs, setIsCs] = useState(true)
    useEffect(() => {
        const {pathname, search, hash} = window.location;
        if (LEGACY_CS_PREFIX.test(pathname)) {
            router.replace((pathname.replace(LEGACY_CS_PREFIX, '') || '/') + search + hash);
            return;
        }
        setIsCs(getLocaleFromPath(pathname) === 'cs')
        setIsRedirecting(false)
    }, [router])

    if (isRedirecting) {
        return null
    }

    return (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem'}}>
            <h1 style={{fontSize: '2rem', fontWeight: 500}}>404</h1>
            <p>{isCs ? 'Stránka nenalezena' : 'Page not found'}</p>
            <Link href={localizePath('/', isCs ? 'cs' : 'en')} style={{textDecoration: 'underline'}}>
                {isCs ? 'Zpět na hlavní stránku' : 'Back to homepage'}
            </Link>
        </div>
    )
}
