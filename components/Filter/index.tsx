'use client'
import React, {FunctionComponent, useMemo, useState} from 'react';
import styles from './index.module.scss';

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

        console.log(tagCount)
        console.log(result)

        setCategories(filteredArray)

    }, [projects])

    return (
        <div className={styles.filterContainer}>
            {categories?.map((category) => (
                <div key={category.value} className={styles.category}>
                    <div className={styles.categoryCount}>
                        <p>{category.count}</p>
                    </div>
                    <p>
                        {category.value}
                    </p>
                </div>
            ))}
        </div>
    );
};

export default Filter;
