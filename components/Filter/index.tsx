'use client'
import React, {FunctionComponent, useContext, useMemo} from 'react';
import styles from './index.module.scss';
import Tag from '../../components/Filter/Tag';
import {Project} from '../Projects/Project';
import {useSearchParams} from 'next/navigation';
import Link from 'next/link';
import {useLocalizeHref, useTranslations} from '@/utils/locale';
import {CursorContext, CursorSVG} from '@/components/CustomStyles';
import BouncingPlayground from './BouncingPlayground';

interface FilterProps {
    readonly projects: Project[];
}

const Filter: FunctionComponent<FilterProps> = ({projects}) => {
    const searchParams = useSearchParams()
    const filter = searchParams?.get('filter')

    const t = useTranslations();
    const localizeHref = useLocalizeHref();

    const categories = useMemo(() => {
        let tags = [];
        for (let project of projects) {
            for (let myTag of project.myTags) {
                tags.push(myTag.label);
            }
        }

        const tagCount: { [name: string]: number } = {};
        tags.forEach(tag => {
            tagCount[tag] = (tagCount[tag] || 0) + 1;
        });

        return Object.keys(tagCount).map((str) => ({
            value: str,
            count: tagCount[str],
        }));
    }, [projects])


    const getValue = (value: string) => {
        // @ts-ignore
        let result = t[value.replace(/[^a-zA-Z0-9]+/g, "")];
        if (result !== undefined) {
            return result;
        }
        return ''
    };

    const {setCursorType} = useContext(CursorContext);

    return (
        <>
            <BouncingPlayground/>
            <div className={styles.filterButtonContainer}>
                <Link href={localizeHref('/playground')}
                      className={styles.playgroundButton}
                      onMouseEnter={() => setCursorType(CursorSVG.PLAYGROUND)}
                      onMouseLeave={() => setCursorType(undefined)}
                >
                    Playground{' '}
                    <span className={styles.stars} aria-hidden={true}>
                        {[0, 1, 2].map((index) => <span key={index}>*</span>)}
                    </span>
                </Link>
            </div>
            <div className={styles.filterContainer}>
                {categories?.map((category) => (
                    <React.Fragment key={category.value}>
                        {filter === category.value ?
                                <Tag value={getValue(category.value)}
                                     close={true}
                                     href={{ pathname: '/'}}
                                />
                            :
                                <Tag value={getValue(category.value)}
                                     count={category.count}
                                     href={{ pathname: '/', query: { filter: category.value } }}
                                />
                        }
                    </React.Fragment>
                ))}
            </div>
        </>
    );
};

export default Filter;


