'use client'
import Link from 'next/link';
import {useRouter} from 'next/router';

export default function NotFound() {
    const router = useRouter()
    const isCs = router.locale === 'cs'

    return (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem'}}>
            <h1 style={{fontSize: '2rem', fontWeight: 500}}>404</h1>
            <p>{isCs ? 'Stránka nenalezena' : 'Page not found'}</p>
            <Link href="/" style={{textDecoration: 'underline'}}>
                {isCs ? 'Zpět na hlavní stránku' : 'Back to homepage'}
            </Link>
        </div>
    )
}
