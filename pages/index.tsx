import Projects from '@/components/Projects';
import About from '@/components/About';
import styles from './page.module.scss';
import Layout from '@/components/Layout';
import Filter from '@/components/Filter';
import {useFetchAbout, useFetchProjects} from '@/utils/useSanityData';
import Language from '../components/Languages';
import Loading from '@/components/Loading';

export default function Home() {
    const {data: projects, loading: loadingProjects} = useFetchProjects()
    const {data: about, loading: loadingAbout} = useFetchAbout()

    return (
        <Layout>
            {!loadingProjects && !loadingAbout ?
                <>
                    <About data={about} />

                    <div className={styles.rightContainer}>
                        {projects &&
                            <>
                                <Filter projects={projects}/>
                                <Language />

                                <Projects projects={projects} />
                            </>

                        }
                    </div>
                </>
                :
                <Loading />
            }
        </Layout>
    );
}