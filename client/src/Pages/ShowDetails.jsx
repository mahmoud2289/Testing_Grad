import Footer from "../components/Layout/Footer";
import Header from "../components/Layout/Header";
import ShowJobDetailsMain from "../components/Candidate/showJobsDetails/ShowDetailsMain";
import styles from "./FindJobs.module.css";

export default function ShowDetails() {
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.main}>
        <ShowJobDetailsMain />
      </main>
      <Footer />
    </div>
  );
}