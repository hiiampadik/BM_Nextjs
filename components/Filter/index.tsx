'use client'
import React, {FunctionComponent, useMemo, useState} from 'react';
import styles from './index.module.scss';
import Tag from '@/components/Filter/Tag';
import Link from 'next/link';

interface FilterProps {
    readonly projects: any[];
    readonly handleFilter: (key: string) => void
}

const Filter: FunctionComponent<FilterProps> = ({projects, handleFilter}) => {

    const [categories, setCategories] = useState<{value: string, count: number}[]>()

    useMemo(() => {
        let tags = [];
        for (let project of projects) {
            for (let myTag of project.myTags) {
                tags.push(myTag.label);
            }
        }

        const tagCount = tags.reduce((obj, str) => {
            obj[str] = obj[str] ? obj[str] + 1 : 1;
            return obj;
        }, {});

        const result = Object.keys(tagCount).map((str) => ({
            value: str,
            count: tagCount[str],
        }));

        const filteredArray = result.filter(obj => !obj.value.startsWith('w/'));

        setCategories(filteredArray)

    }, [projects])

    return (
        <div className={styles.filterContainer}>
            {categories?.map((category) => (
                <Link key={category.value}
                      href={{ pathname: '/', query: { filter: category.value } }}>
                    <Tag key={category.value}
                         value={category.value}
                         count={category.count}
                    />
                </Link>
            ))}
        </div>
    );
};

export default Filter;


