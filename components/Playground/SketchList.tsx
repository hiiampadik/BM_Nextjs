import React, {FunctionComponent} from 'react';
import Link from 'next/link';
import {useLocale, useLocalizeHref} from '@/utils/locale';
import {classNames} from '@/utils/classNames';
import {sketches} from '@/playground/registry';
import type {Localized, PlaygroundEntry} from '@/playground/types';
import styles from '@/pages/playground/index.module.scss';

interface SketchListProps {
    readonly heading: string;
    readonly activeSlug?: string;
    readonly onHover?: (entry: PlaygroundEntry) => void;
    readonly showDescriptions?: boolean;
}

const SketchList: FunctionComponent<SketchListProps> = ({heading, activeSlug, onHover, showDescriptions = true}) => {
    const locale = useLocale();
    const localizeHref = useLocalizeHref();
    const localize = (text: Localized) => (locale === 'cs' ? text.cs : text.en);

    return (
        <nav className={styles.list}>
            <h2>{heading}</h2>
            {sketches.map((entry) => (
                <Link
                    key={entry.slug}
                    href={localizeHref(`/playground/${entry.slug}`)}
                    className={classNames([styles.item, entry.slug === activeSlug && styles.active])}
                    onMouseEnter={() => onHover?.(entry)}
                >
                    <h3>{localize(entry.title)}</h3>
                    <span className={styles.year}>{entry.year}</span>
                    {showDescriptions && <p>{localize(entry.description)}</p>}
                </Link>
            ))}
        </nav>
    );
};

export default SketchList;
