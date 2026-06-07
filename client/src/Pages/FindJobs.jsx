import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import FindJobsMain from "../components/Candidate/FindJob/FindJobsMain";
import styles from "./FindJobs.module.css";

export default function FindJobs() {
    return (
        <div className={styles.page}>
            <Header />
            <main className={styles.main}>
                <div className={styles.container}>
                    <FindJobsMain />
                </div>
            </main>
            <Footer />
        </div>
    );
}
