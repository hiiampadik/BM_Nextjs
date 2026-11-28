'use client'
import Link from 'next/link';
import {useEffect, useState} from 'react';
import {getLocaleFromPath, localizePath} from '@/utils/locale';

export default function NotFound() {
    // A single 404.html serves every missing URL, so the language comes from the browser URL.
    const [isCs, setIsCs] = useState(true)
    useEffect(() => {
        setIsCs(getLocaleFromPath(window.location.pathname) === 'cs')
    }, [])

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
