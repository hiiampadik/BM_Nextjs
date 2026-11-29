'use client'
import React, {FunctionComponent, useContext, useMemo, useState} from 'react';
import styles from './index.module.scss';
import Tag from '../../components/Filter/Tag';
import {Project} from '../Projects/Project';
import {useSearchParams} from 'next/navigation';
import Link from 'next/link';
import {useLocalizeHref, useTranslations} from '@/utils/locale';
import {CursorContext, CursorSVG} from '@/components/CustomStyles';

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

        let result = Object.keys(tagCount).map((str) => ({
            value: str,
            count: tagCount[str],
        }));

        const colabLength = result.reduce(
            (accumulator, currentValue) => {
                return currentValue.value.startsWith('w/') ? accumulator + currentValue.count : accumulator
            },
            0,
        );


        if (colabLength > 0){
            result.push({value: 'Collaborations', count: colabLength})
        }

        return result
    }, [projects])


    const getValue = (value: string) => {
        // @ts-ignore
        let result = t[value.replace(/[^a-zA-Z0-9]+/g, "")];
        if (result !== undefined) {
            return result;
        }
        return ''
    };

    const [showFilter, setShowFilter] = useState(false)

    const {setCursorType} = useContext(CursorContext);

    return (
        <>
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
                <div className={styles.filterButton}
                     onClick={() => setShowFilter(e => !e)}
                     onMouseEnter={() => setCursorType(CursorSVG.FILTER)}
                     onMouseLeave={() => setCursorType(undefined)}
                >
                    Filter
                </div>
                {categories?.map((category) => (
                    <React.Fragment key={category.value}>
                        {filter === category.value &&
                            <Tag value={getValue(category.value)}
                                 href={{ pathname: '/'}}
                            />
                        }
                    </React.Fragment>
                ))}
            </div>
            {showFilter &&
                <div className={styles.filterContainer}>
                    {categories?.map((category) => (
                        <React.Fragment key={category.value}>
                            {filter === category.value ?
                                    <Tag value={getValue(category.value)}
                                         close={true}
                                         href={{ pathname: '/'}}
                                         handleClick={() => setShowFilter(false)}
                                    />
                                :
                                    <Tag value={getValue(category.value)}
                                         count={category.count}
                                         href={{ pathname: '/', query: { filter: category.value } }}
                                         handleClick={() => setShowFilter(false)}
                                    />
                            }
                        </React.Fragment>
                    ))}
                </div>
            }
        </>
    );
};

export default Filter;


