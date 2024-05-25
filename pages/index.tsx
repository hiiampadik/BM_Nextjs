import Projects from '../components/Projects';
import styles from './page.module.scss';
import Layout from '../components/Layout';
import Filter from '../components/Filter';
import { useFetchProjects} from '@/utils/useSanityData';
import {inDevEnvironment} from '@/utils/env';


export default function Home() {
    const {data: projects} = useFetchProjects()

    console.log(inDevEnvironment);
    return (
        <Layout loading={projects === null}>
            {projects &&
                <>
                    <div className={styles.rightContainer}>
                        <Filter projects={projects}/>
                        <Projects projects={projects} />
                    </div>
                </>
            }
        </Layout>
    );
}

