import {useRouter} from 'next/router';
import cs from '@/components/Languages/cs';
import en from '@/components/Languages/en';

// Locale is encoded in the URL instead of Next.js built-in i18n (which a static export
// on GitHub Pages can't do): Czech lives at the root, English under /en.

export type Locale = 'cs' | 'en';

const EN_PREFIX = '/en';

export const getLocaleFromPath = (path: string): Locale => {
    const pathname = path.split(/[?#]/)[0];
    return pathname === EN_PREFIX || pathname.startsWith(EN_PREFIX + '/') ? 'en' : 'cs';
};

export const stripLocale = (path: string): string => {
    if (getLocaleFromPath(path) === 'cs') {
        return path;
    }
    const rest = path.slice(EN_PREFIX.length);
    return rest.startsWith('/') ? rest : '/' + rest;
};

export const localizePath = (path: string, locale: Locale): string => {
    const clean = stripLocale(path);
    if (locale === 'cs') {
        return clean;
    }
    // '/' → '/en', '/?filter=x' → '/en?filter=x', '/projects/x' → '/en/projects/x'
    return clean === '/' || clean.startsWith('/?') || clean.startsWith('/#')
        ? EN_PREFIX + clean.slice(1)
        : EN_PREFIX + clean;
};

export const isHomePath = (pathname: string | null): boolean =>
    pathname !== null && stripLocale(pathname) === '/';

// router.pathname is the route ('/en/projects/[slug]'), so it is correct during prerender too.
export const useLocale = (): Locale => getLocaleFromPath(useRouter().pathname);

export const useTranslations = () => (useLocale() === 'cs' ? cs : en);

type HrefObject = {pathname?: string | null, query?: any};

// Prefixes internal links with /en on English pages (built-in i18n used to do this).
export const useLocalizeHref = () => {
    const locale = useLocale();
    function localizeHref(href: string): string;
    function localizeHref(href: HrefObject): HrefObject;
    function localizeHref(href: string | HrefObject): string | HrefObject {
        if (typeof href === 'string') {
            return href.startsWith('/') ? localizePath(href, locale) : href;
        }
        if (href.pathname?.startsWith('/')) {
            return {...href, pathname: localizePath(href.pathname, locale)};
        }
        return href;
    }
    return localizeHref;
};
